import { useState, useEffect, useRef, useCallback } from 'react';
import { RoomParticipant, RoomLeaderboardEntry, TimerMode } from '../types';
import { getUserProfile, saveUserProfile, addRecentRoom, UserProfile } from '../utils/studyRoomStorage';

interface UseStudyRoomOptions {
  currentMode: TimerMode;
  timeLeft: number;
  totalDuration: number;
  isRunning: boolean;
  weeklyMinutes: number;
  streakDays: number;
  onSimultaneousStartRequested?: (durationMinutes: number, initiatorName: string) => void;
}

export function useStudyRoom(options: UseStudyRoomOptions) {
  const {
    currentMode,
    timeLeft,
    totalDuration,
    isRunning,
    weeklyMinutes,
    streakDays,
    onSimultaneousStartRequested,
  } = options;

  const [profile, setProfile] = useState<UserProfile>(getUserProfile);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [roomName, setRoomName] = useState<string>('');
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [participants, setParticipants] = useState<RoomParticipant[]>([]);
  const [leaderboard, setLeaderboard] = useState<RoomLeaderboardEntry[]>([]);
  const [lastReaction, setLastReaction] = useState<{
    senderName: string;
    emoji: string;
    message: string;
    timestamp: number;
  } | null>(null);

  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const latestStatusRef = useRef({
    currentMode,
    timeLeft,
    totalDuration,
    isRunning,
    weeklyMinutes,
    streakDays,
    profile,
  });

  // Keep latest status ref updated
  useEffect(() => {
    latestStatusRef.current = {
      currentMode,
      timeLeft,
      totalDuration,
      isRunning,
      weeklyMinutes,
      streakDays,
      profile,
    };
  }, [currentMode, timeLeft, totalDuration, isRunning, weeklyMinutes, streakDays, profile]);

  // Check URL on initial mount for `?room=xyz`
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlRoom = urlParams.get('room');
      if (urlRoom) {
        joinRoom(urlRoom);
      }
    } catch {}
  }, []);

  const sendWsMessage = useCallback((payload: object) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(payload));
    }
  }, []);

  // Connect to room WebSocket
  const connectToRoom = useCallback(
    (targetRoomId: string, customRoomName?: string) => {
      if (socketRef.current) {
        socketRef.current.close();
      }

      setIsConnecting(true);
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      try {
        const ws = new WebSocket(wsUrl);
        socketRef.current = ws;

        ws.onopen = () => {
          setIsConnected(true);
          setIsConnecting(false);
          setRoomId(targetRoomId);
          addRecentRoom(targetRoomId);

          // Update URL param without full reload
          try {
            const url = new URL(window.location.href);
            url.searchParams.set('room', targetRoomId);
            window.history.replaceState({}, '', url.toString());
          } catch {}

          const currentStatus: 'focusing' | 'onBreak' | 'idle' = !latestStatusRef.current.isRunning
            ? 'idle'
            : latestStatusRef.current.currentMode === 'focus'
            ? 'focusing'
            : 'onBreak';

          // Send join message
          ws.send(
            JSON.stringify({
              type: 'join_room',
              roomId: targetRoomId,
              roomName: customRoomName || `Room #${targetRoomId.toUpperCase()}`,
              user: {
                id: latestStatusRef.current.profile.id,
                name: latestStatusRef.current.profile.name,
                avatarColor: latestStatusRef.current.profile.avatarColor,
                status: currentStatus,
                mode: latestStatusRef.current.currentMode,
                timeLeft: latestStatusRef.current.timeLeft,
                totalDuration: latestStatusRef.current.totalDuration,
                weeklyMinutes: latestStatusRef.current.weeklyMinutes,
                streakDays: latestStatusRef.current.streakDays,
              },
            })
          );
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            switch (data.type) {
              case 'room_state':
                setRoomName(data.roomName || `Room #${data.roomId}`);
                setParticipants(data.participants || []);
                if (data.leaderboard) setLeaderboard(data.leaderboard);
                break;

              case 'participant_joined':
                if (data.participant) {
                  setParticipants((prev) => {
                    const filtered = prev.filter((p) => p.id !== data.participant.id);
                    return [...filtered, data.participant];
                  });
                }
                if (data.leaderboard) setLeaderboard(data.leaderboard);
                break;

              case 'participant_updated':
                if (data.participant) {
                  setParticipants((prev) => {
                    const idx = prev.findIndex((p) => p.id === data.participant.id);
                    if (idx >= 0) {
                      const copy = [...prev];
                      copy[idx] = data.participant;
                      return copy;
                    }
                    return [...prev, data.participant];
                  });
                }
                if (data.leaderboard) setLeaderboard(data.leaderboard);
                break;

              case 'participant_left':
                if (data.userId) {
                  setParticipants((prev) => prev.filter((p) => p.id !== data.userId));
                }
                if (data.leaderboard) setLeaderboard(data.leaderboard);
                break;

              case 'simultaneous_session_started':
                if (onSimultaneousStartRequested) {
                  onSimultaneousStartRequested(
                    data.durationMinutes || 25,
                    data.initiatorName || 'Study partner'
                  );
                }
                break;

              case 'reaction_received':
                setLastReaction({
                  senderName: data.senderName,
                  emoji: data.emoji,
                  message: data.message,
                  timestamp: data.timestamp,
                });
                break;
            }
          } catch (e) {
            console.error('Error handling WS message:', e);
          }
        };

        ws.onerror = (err) => {
          console.warn('Study Room WebSocket warning:', err);
          setIsConnecting(false);
        };

        ws.onclose = () => {
          setIsConnected(false);
          setIsConnecting(false);
        };
      } catch (e) {
        console.error('Failed to create WebSocket:', e);
        setIsConnecting(false);
      }
    },
    [onSimultaneousStartRequested]
  );

  const joinRoom = useCallback(
    (targetRoomId: string, customRoomName?: string) => {
      const cleanId = targetRoomId.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-');
      if (!cleanId) return;
      connectToRoom(cleanId, customRoomName);
    },
    [connectToRoom]
  );

  const leaveRoom = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
    setRoomId(null);
    setParticipants([]);
    setLeaderboard([]);
    setIsConnected(false);

    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    } catch {}
  }, []);

  // Broadcast timer/mode changes to connected study room
  useEffect(() => {
    if (!isConnected || !roomId) return;

    const currentStatus: 'focusing' | 'onBreak' | 'idle' = !isRunning
      ? 'idle'
      : currentMode === 'focus'
      ? 'focusing'
      : 'onBreak';

    sendWsMessage({
      type: 'update_status',
      status: currentStatus,
      mode: currentMode,
      timeLeft,
      totalDuration,
      weeklyMinutes,
      streakDays,
      name: profile.name,
    });
  }, [isConnected, roomId, isRunning, currentMode, Math.floor(timeLeft / 5), weeklyMinutes, streakDays, profile.name, sendWsMessage]);

  const updateProfile = useCallback(
    (newName: string, newColor?: string) => {
      const updated: UserProfile = {
        ...profile,
        name: newName.trim() || profile.name,
        avatarColor: newColor || profile.avatarColor,
      };
      setProfile(updated);
      saveUserProfile(updated);

      if (isConnected && roomId) {
        sendWsMessage({
          type: 'update_status',
          name: updated.name,
        });
      }
    },
    [profile, isConnected, roomId, sendWsMessage]
  );

  const startSimultaneousFocus = useCallback(
    (durationMinutes: number) => {
      if (!isConnected || !roomId) return;
      sendWsMessage({
        type: 'start_simultaneous_session',
        initiatorName: profile.name,
        durationMinutes,
      });
    },
    [isConnected, roomId, profile.name, sendWsMessage]
  );

  const sendReaction = useCallback(
    (emoji: string, message: string) => {
      if (!isConnected || !roomId) return;
      sendWsMessage({
        type: 'send_reaction',
        senderName: profile.name,
        emoji,
        message,
      });
    },
    [isConnected, roomId, profile.name, sendWsMessage]
  );

  const getShareableLink = useCallback(() => {
    if (!roomId) return window.location.href;
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomId);
    return url.toString();
  }, [roomId]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        window.clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, []);

  return {
    roomId,
    roomName,
    isConnected,
    isConnecting,
    participants,
    leaderboard,
    profile,
    lastReaction,
    joinRoom,
    leaveRoom,
    updateProfile,
    startSimultaneousFocus,
    sendReaction,
    getShareableLink,
  };
}
