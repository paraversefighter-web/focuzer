import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import {
  generateMoodFocusTip,
  generateSessionDebrief,
  predictFocusDifficulty,
} from './src/server/geminiAi';

interface Participant {
  id: string;
  name: string;
  avatarColor: string;
  status: 'focusing' | 'onBreak' | 'idle';
  mode: 'focus' | 'shortBreak' | 'longBreak';
  timeLeft: number;
  totalDuration: number;
  weeklyMinutes: number;
  streakDays: number;
  lastUpdated: number;
  socket?: WebSocket;
}

interface RoomState {
  id: string;
  name: string;
  createdAt: number;
  participants: Map<string, Participant>;
  leaderboardHistory: Map<string, { id: string; name: string; avatarColor: string; weeklyMinutes: number; streakDays: number; lastSeen: number }>;
}

const rooms = new Map<string, RoomState>();

// Helper to clean participant object before sending to clients (omit socket)
function sanitizeParticipant(p: Participant) {
  return {
    id: p.id,
    name: p.name,
    avatarColor: p.avatarColor,
    status: p.status,
    mode: p.mode,
    timeLeft: p.timeLeft,
    totalDuration: p.totalDuration,
    weeklyMinutes: p.weeklyMinutes,
    streakDays: p.streakDays,
    lastUpdated: p.lastUpdated,
  };
}

function getOrCreateRoom(roomId: string, roomName?: string): RoomState {
  let room = rooms.get(roomId);
  if (!room) {
    room = {
      id: roomId,
      name: roomName || `Study Room ${roomId.slice(0, 6)}`,
      createdAt: Date.now(),
      participants: new Map(),
      leaderboardHistory: new Map(),
    };
    rooms.set(roomId, room);
  }
  return room;
}

function broadcastToRoom(roomId: string, message: object, excludeSocket?: WebSocket) {
  const room = rooms.get(roomId);
  if (!room) return;

  const data = JSON.stringify(message);
  for (const [, participant] of room.participants) {
    if (participant.socket && participant.socket.readyState === WebSocket.OPEN) {
      if (excludeSocket && participant.socket === excludeSocket) continue;
      participant.socket.send(data);
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API: Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // API: Get room info and leaderboard
  app.get('/api/rooms/:roomId', (req, res) => {
    const { roomId } = req.params;
    const room = rooms.get(roomId);
    if (!room) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const participantsList = Array.from(room.participants.values()).map(sanitizeParticipant);
    const leaderboard = Array.from(room.leaderboardHistory.values()).sort(
      (a, b) => b.weeklyMinutes - a.weeklyMinutes
    );

    res.json({
      id: room.id,
      name: room.name,
      createdAt: room.createdAt,
      participants: participantsList,
      leaderboard,
    });
  });

  // AI API: Mood Check-in (1-line personalized focus tip)
  app.post('/api/ai/mood-checkin', async (req, res) => {
    try {
      const { mood, task, durationMinutes } = req.body;
      if (!mood || typeof mood !== 'string') {
        return res.status(400).json({ error: 'Mood is required' });
      }
      const result = await generateMoodFocusTip({
        mood,
        task,
        durationMinutes: typeof durationMinutes === 'number' ? durationMinutes : 25,
      });
      res.json(result);
    } catch (err: any) {
      console.error('Mood check-in route error:', err);
      res.status(500).json({ error: err.message || 'Failed to process mood check-in' });
    }
  });

  // AI API: Session Debrief (asks what you accomplished & auto-summarizes week's work into bullets)
  app.post('/api/ai/session-debrief', async (req, res) => {
    try {
      const { accomplishment, currentSession, recentSessions } = req.body;
      const result = await generateSessionDebrief({
        accomplishment: accomplishment || '',
        currentSession: currentSession || { durationMinutes: 25 },
        recentSessions: Array.isArray(recentSessions) ? recentSessions : [],
      });
      res.json(result);
    } catch (err: any) {
      console.error('Session debrief route error:', err);
      res.status(500).json({ error: err.message || 'Failed to generate session debrief' });
    }
  });

  // AI API: Smart Difficulty Prediction (predicts difficult slots and suggests adaptive session lengths)
  app.post('/api/ai/difficulty-prediction', async (req, res) => {
    try {
      const { currentDay, currentHour, recentSessions, attempts } = req.body;
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const now = new Date();
      const resolvedDay = currentDay || dayNames[now.getDay()];
      const resolvedHour = typeof currentHour === 'number' ? currentHour : now.getHours();

      const result = await predictFocusDifficulty({
        currentDay: resolvedDay,
        currentHour: resolvedHour,
        recentSessions: Array.isArray(recentSessions) ? recentSessions : [],
        attempts: Array.isArray(attempts) ? attempts : [],
      });
      res.json(result);
    } catch (err: any) {
      console.error('Difficulty prediction route error:', err);
      res.status(500).json({ error: err.message || 'Failed to predict difficulty' });
    }
  });

  // Create HTTP server
  const server = http.createServer(app);

  // Attach WebSocket server
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    let currentRoomId: string | null = null;
    let currentUserId: string | null = null;

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString());

        switch (msg.type) {
          case 'join_room': {
            const { roomId, roomName, user } = msg;
            if (!roomId || !user?.id) return;

            currentRoomId = roomId;
            currentUserId = user.id;

            const room = getOrCreateRoom(roomId, roomName);

            // Update participant
            const participant: Participant = {
              id: user.id,
              name: user.name || 'Anonymous Learner',
              avatarColor: user.avatarColor || '#7D8471',
              status: user.status || 'focusing',
              mode: user.mode || 'focus',
              timeLeft: typeof user.timeLeft === 'number' ? user.timeLeft : 1500,
              totalDuration: typeof user.totalDuration === 'number' ? user.totalDuration : 1500,
              weeklyMinutes: typeof user.weeklyMinutes === 'number' ? user.weeklyMinutes : 0,
              streakDays: typeof user.streakDays === 'number' ? user.streakDays : 1,
              lastUpdated: Date.now(),
              socket: ws,
            };

            room.participants.set(user.id, participant);

            // Also update persistent leaderboard history for this room
            room.leaderboardHistory.set(user.id, {
              id: user.id,
              name: participant.name,
              avatarColor: participant.avatarColor,
              weeklyMinutes: participant.weeklyMinutes,
              streakDays: participant.streakDays,
              lastSeen: Date.now(),
            });

            // Send initial state to the connecting client
            const participantsList = Array.from(room.participants.values()).map(sanitizeParticipant);
            const leaderboardList = Array.from(room.leaderboardHistory.values()).sort(
              (a, b) => b.weeklyMinutes - a.weeklyMinutes
            );

            ws.send(
              JSON.stringify({
                type: 'room_state',
                roomId: room.id,
                roomName: room.name,
                participants: participantsList,
                leaderboard: leaderboardList,
              })
            );

            // Broadcast to others that a user joined
            broadcastToRoom(
              roomId,
              {
                type: 'participant_joined',
                participant: sanitizeParticipant(participant),
                leaderboard: leaderboardList,
              },
              ws
            );
            break;
          }

          case 'update_status': {
            if (!currentRoomId || !currentUserId) return;
            const room = rooms.get(currentRoomId);
            if (!room) return;

            const participant = room.participants.get(currentUserId);
            if (!participant) return;

            if (msg.status) participant.status = msg.status;
            if (msg.mode) participant.mode = msg.mode;
            if (typeof msg.timeLeft === 'number') participant.timeLeft = msg.timeLeft;
            if (typeof msg.totalDuration === 'number') participant.totalDuration = msg.totalDuration;
            if (typeof msg.weeklyMinutes === 'number') {
              participant.weeklyMinutes = msg.weeklyMinutes;
              const leaderEntry = room.leaderboardHistory.get(currentUserId);
              if (leaderEntry) {
                leaderEntry.weeklyMinutes = msg.weeklyMinutes;
                leaderEntry.lastSeen = Date.now();
              }
            }
            if (typeof msg.streakDays === 'number') participant.streakDays = msg.streakDays;
            if (msg.name) participant.name = msg.name;
            participant.lastUpdated = Date.now();

            const leaderboardList = Array.from(room.leaderboardHistory.values()).sort(
              (a, b) => b.weeklyMinutes - a.weeklyMinutes
            );

            broadcastToRoom(currentRoomId, {
              type: 'participant_updated',
              participant: sanitizeParticipant(participant),
              leaderboard: leaderboardList,
            });
            break;
          }

          case 'start_simultaneous_session': {
            // Initiator wants everyone to sync focus start
            if (!currentRoomId) return;
            const room = rooms.get(currentRoomId);
            if (!room) return;

            broadcastToRoom(currentRoomId, {
              type: 'simultaneous_session_started',
              initiatorName: msg.initiatorName || 'A study partner',
              durationMinutes: msg.durationMinutes || 25,
              timestamp: Date.now(),
            });
            break;
          }

          case 'send_reaction': {
            if (!currentRoomId) return;
            broadcastToRoom(currentRoomId, {
              type: 'reaction_received',
              senderName: msg.senderName || 'A study buddy',
              emoji: msg.emoji || '👏',
              message: msg.message || 'Keep it up!',
              timestamp: Date.now(),
            });
            break;
          }
        }
      } catch (err) {
        console.error('WebSocket message parsing error:', err);
      }
    });

    ws.on('close', () => {
      if (currentRoomId && currentUserId) {
        const room = rooms.get(currentRoomId);
        if (room) {
          room.participants.delete(currentUserId);

          const leaderboardList = Array.from(room.leaderboardHistory.values()).sort(
            (a, b) => b.weeklyMinutes - a.weeklyMinutes
          );

          broadcastToRoom(currentRoomId, {
            type: 'participant_left',
            userId: currentUserId,
            leaderboard: leaderboardList,
          });

          // If room is empty, we keep it for 1 hour
        }
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server and WebSocket running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
