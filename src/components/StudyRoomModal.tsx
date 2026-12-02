import React, { useState } from 'react';
import {
  Users,
  Copy,
  Check,
  Share2,
  Trophy,
  Flame,
  Play,
  Sparkles,
  LogOut,
  Clock,
  Coffee,
  Circle,
  Edit2,
  Smile,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { RoomParticipant, RoomLeaderboardEntry, TimerMode } from '../types';
import { ThemeConfig } from '../utils/theme';
import { UserProfile, generateRoomCode, getRecentRooms } from '../utils/studyRoomStorage';

interface StudyRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string | null;
  roomName: string;
  isConnected: boolean;
  isConnecting: boolean;
  participants: RoomParticipant[];
  leaderboard: RoomLeaderboardEntry[];
  profile: UserProfile;
  onJoinRoom: (roomId: string, customName?: string) => void;
  onLeaveRoom: () => void;
  onUpdateProfile: (name: string, color?: string) => void;
  onStartSimultaneousFocus: (durationMinutes: number) => void;
  onSendReaction: (emoji: string, message: string) => void;
  getShareableLink: () => string;
  theme: ThemeConfig;
  currentMode: TimerMode;
  isTimerRunning: boolean;
  weeklyMinutes: number;
}

const AVATAR_COLORS = [
  '#7D8471', // Sage
  '#4A6B82', // Ocean
  '#9E5D4E', // Terracotta
  '#5C7359', // Forest
  '#A3753E', // Amber
  '#685A75', // Lavender
  '#4E727A', // Teal
];

export const StudyRoomModal: React.FC<StudyRoomModalProps> = ({
  isOpen,
  onClose,
  roomId,
  roomName,
  isConnected,
  isConnecting,
  participants,
  leaderboard,
  profile,
  onJoinRoom,
  onLeaveRoom,
  onUpdateProfile,
  onStartSimultaneousFocus,
  onSendReaction,
  getShareableLink,
  theme,
  currentMode,
  isTimerRunning,
  weeklyMinutes,
}) => {
  const [activeTab, setActiveTab] = useState<'co-focus' | 'leaderboard' | 'profile'>('co-focus');
  const [inputRoomCode, setInputRoomCode] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [editingName, setEditingName] = useState(profile.name);
  const [selectedColor, setSelectedColor] = useState(profile.avatarColor);
  const [coFocusDuration, setCoFocusDuration] = useState<number>(25);
  const [recentRooms] = useState<string[]>(getRecentRooms);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    const link = getShareableLink();
    navigator.clipboard.writeText(link).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  const handleCreateNewRoom = () => {
    const newCode = generateRoomCode();
    onJoinRoom(newCode, `Study Room #${newCode}`);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputRoomCode.trim()) {
      onJoinRoom(inputRoomCode.trim());
      setInputRoomCode('');
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingName.trim()) {
      onUpdateProfile(editingName.trim(), selectedColor);
      setActiveTab('co-focus');
    }
  };

  const formatMinutes = (mins: number) => {
    const hours = (mins / 60).toFixed(1);
    return `${hours}h`;
  };

  const formatSecondsToMMSS = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div
      id="study-room-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="study-room-modal-content"
        className={`w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl transition-all duration-300 ${theme.surface} ${theme.border} ${theme.text}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={`p-6 border-b ${theme.border} flex items-center justify-between`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#7D8471]/15 text-[#7D8471] flex items-center justify-center border border-[#7D8471]/20">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold tracking-tight">
                  {roomId ? (roomName || `Room #${roomId}`) : 'Co-Focus Study Room'}
                </h3>
                {isConnected && (
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live
                  </span>
                )}
              </div>
              <p className="text-xs opacity-70">
                {roomId
                  ? 'Study with friends in real-time with privacy-respecting status'
                  : 'Join or start a synchronized focus session with friends'}
              </p>
            </div>
          </div>

          <button
            id="study-room-close-btn"
            onClick={onClose}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
          >
            ✕
          </button>
        </div>

        {/* Not in a Room: Join or Create Screen */}
        {!roomId ? (
          <div className="p-6 space-y-6">
            {/* Quick Profile preview */}
            <div className={`p-4 rounded-2xl border ${theme.border} bg-black/5 dark:bg-white/5 flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-xs"
                  style={{ backgroundColor: profile.avatarColor }}
                >
                  {profile.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-semibold">{profile.name}</div>
                  <div className="text-xs opacity-70">Your study persona (visible to friends)</div>
                </div>
              </div>
              <button
                id="study-room-edit-profile-btn"
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border ${theme.border} ${theme.surfaceHover} cursor-pointer`}
              >
                <Edit2 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>

            {/* Create Instant Room */}
            <div className={`p-5 rounded-2xl border ${theme.border} flex flex-col items-center text-center space-y-3 bg-[#7D8471]/5`}>
              <div className="w-12 h-12 rounded-2xl bg-[#7D8471]/20 text-[#7D8471] flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-semibold">Start a New Study Room</h4>
                <p className="text-xs opacity-75 max-w-sm mt-0.5">
                  Generate a private room link to share with classmates, friends, or study groups.
                </p>
              </div>
              <button
                id="create-study-room-btn"
                onClick={handleCreateNewRoom}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7D8471] text-white text-sm font-medium hover:bg-[#6e7463] transition-all cursor-pointer shadow-sm"
              >
                <Users className="w-4 h-4" />
                <span>Create Instant Room</span>
              </button>
            </div>

            {/* Join Existing Room via Code */}
            <form onSubmit={handleJoinSubmit} className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider opacity-80">
                Or Join with Room Code / Link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. calm-library-42"
                  value={inputRoomCode}
                  onChange={(e) => setInputRoomCode(e.target.value)}
                  className={`flex-1 px-4 py-2.5 rounded-xl border text-sm focus:outline-hidden focus:ring-2 focus:ring-[#7D8471] ${theme.border} ${theme.surface}`}
                />
                <button
                  type="submit"
                  disabled={!inputRoomCode.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[#7D8471] text-white text-sm font-medium hover:bg-[#6e7463] disabled:opacity-50 transition-all cursor-pointer"
                >
                  Join
                </button>
              </div>
            </form>

            {/* Recent Rooms */}
            {recentRooms.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
                  Recent Rooms
                </span>
                <div className="flex flex-wrap gap-2">
                  {recentRooms.map((rId) => (
                    <button
                      key={rId}
                      onClick={() => onJoinRoom(rId)}
                      className={`text-xs px-3 py-1.5 rounded-xl border ${theme.border} ${theme.surfaceHover} cursor-pointer transition-all flex items-center gap-1.5`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#7D8471]" />
                      <span>{rId}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Privacy note */}
            <div className="flex items-center gap-2 text-xs opacity-70 border-t pt-4 border-black/5 dark:border-white/5">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                <strong>Privacy-respecting:</strong> Friends only see your focus/break status and timer. No video, microphones, or screen monitoring.
              </span>
            </div>
          </div>
        ) : (
          /* In a Room: Co-Focus, Leaderboard, and Share View */
          <div>
            {/* Shareable Link Banner */}
            <div className={`px-6 py-3 border-b ${theme.border} bg-black/5 dark:bg-white/5 flex flex-wrap items-center justify-between gap-3`}>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
                  Room Link:
                </span>
                <code className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10">
                  ?room={roomId}
                </code>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="copy-room-link-btn"
                  onClick={handleCopyLink}
                  className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                    copiedLink
                      ? 'bg-emerald-500 text-white border-emerald-500'
                      : `${theme.border} ${theme.surface} hover:bg-black/5 dark:hover:bg-white/10`
                  }`}
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Link Copied!' : 'Copy Invite Link'}</span>
                </button>

                <button
                  id="leave-room-btn"
                  onClick={onLeaveRoom}
                  title="Leave Room"
                  className={`p-1.5 rounded-lg border text-red-500/80 hover:text-red-600 hover:bg-red-500/10 transition-all cursor-pointer ${theme.border}`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className={`flex border-b ${theme.border} px-6 pt-2 gap-4 text-xs font-semibold`}>
              <button
                onClick={() => setActiveTab('co-focus')}
                className={`pb-2.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'co-focus'
                    ? 'border-[#7D8471] text-[#7D8471]'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Friends Live Status ({participants.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('leaderboard')}
                className={`pb-2.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'leaderboard'
                    ? 'border-[#7D8471] text-[#7D8471]'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" />
                <span>Weekly Leaderboard</span>
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`pb-2.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'profile'
                    ? 'border-[#7D8471] text-[#7D8471]'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>My Profile</span>
              </button>
            </div>

            {/* Tab 1: Live Friends Status & Co-Focusing */}
            {activeTab === 'co-focus' && (
              <div className="p-6 space-y-6">
                {/* Simultaneous Focus Launch Bar */}
                <div className={`p-4 rounded-2xl border ${theme.border} bg-[#7D8471]/10 flex flex-col sm:flex-row items-center justify-between gap-3`}>
                  <div>
                    <h4 className="text-sm font-semibold flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5 text-[#7D8471] fill-current" />
                      <span>Start Simultaneous Co-Focus</span>
                    </h4>
                    <p className="text-xs opacity-75 mt-0.5">
                      Prompt all friends in the room to begin a synchronized session together.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex rounded-lg border border-[#7D8471]/30 p-0.5 bg-black/5 dark:bg-white/5">
                      {[15, 25, 50].map((d) => (
                        <button
                          key={d}
                          onClick={() => setCoFocusDuration(d)}
                          className={`px-2 py-1 rounded-md text-xs font-semibold cursor-pointer transition-all ${
                            coFocusDuration === d
                              ? 'bg-[#7D8471] text-white shadow-xs'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                        >
                          {d}m
                        </button>
                      ))}
                    </div>

                    <button
                      id="launch-simultaneous-session-btn"
                      onClick={() => onStartSimultaneousFocus(coFocusDuration)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#7D8471] text-white text-xs font-semibold hover:bg-[#6e7463] cursor-pointer shadow-xs transition-all"
                    >
                      Start for All
                    </button>
                  </div>
                </div>

                {/* Quick Encouragements / Reactions */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
                    Send Encouragement:
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { emoji: '👏', text: 'High five!' },
                      { emoji: '🔥', text: 'In the zone!' },
                      { emoji: '☕', text: 'Rest well!' },
                      { emoji: '🧠', text: 'Deep flow!' },
                      { emoji: '✨', text: 'Great momentum!' },
                    ].map((item) => (
                      <button
                        key={item.emoji}
                        onClick={() => onSendReaction(item.emoji, item.text)}
                        title={item.text}
                        className={`px-2 py-1 rounded-lg border text-xs ${theme.border} ${theme.surfaceHover} transition-all cursor-pointer hover:scale-110 active:scale-95`}
                      >
                        {item.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Participants List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider opacity-70">
                    <span>Active Study Partners ({participants.length})</span>
                    <span>Live Status</span>
                  </div>

                  {participants.length === 0 ? (
                    <div className={`p-8 text-center rounded-2xl border ${theme.border} opacity-60 text-sm`}>
                      No friends online yet. Share the invite link to study together!
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {participants.map((p) => {
                        const isYou = p.id === profile.id;
                        const isFocusing = p.status === 'focusing';
                        const isOnBreak = p.status === 'onBreak';

                        return (
                          <div
                            key={p.id}
                            className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                              isYou
                                ? 'border-[#7D8471]/40 bg-[#7D8471]/5'
                                : `${theme.border} ${theme.surface}`
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="relative">
                                <div
                                  className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-xs"
                                  style={{ backgroundColor: p.avatarColor }}
                                >
                                  {p.name.slice(0, 2).toUpperCase()}
                                </div>
                                <span
                                  className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white dark:border-neutral-900 ${
                                    isFocusing
                                      ? 'bg-emerald-500 animate-pulse'
                                      : isOnBreak
                                      ? 'bg-amber-500'
                                      : 'bg-neutral-400'
                                  }`}
                                />
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-semibold truncate">{p.name}</span>
                                  {isYou && (
                                    <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-full bg-[#7D8471]/20 text-[#7D8471]">
                                      You
                                    </span>
                                  )}
                                  {p.streakDays > 1 && (
                                    <span className="flex items-center gap-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                                      <Flame className="w-2.5 h-2.5 fill-current" />
                                      {p.streakDays}d
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs opacity-70">
                                  Weekly focus: {formatMinutes(p.weeklyMinutes)}
                                </div>
                              </div>
                            </div>

                            {/* Status Chip */}
                            <div className="shrink-0 text-right">
                              {isFocusing ? (
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                                  <span>Focusing</span>
                                  <span className="font-mono text-[11px] opacity-80">
                                    ({formatSecondsToMMSS(p.timeLeft)})
                                  </span>
                                </div>
                              ) : isOnBreak ? (
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                                  <Coffee className="w-3 h-3" />
                                  <span>On Break</span>
                                  <span className="font-mono text-[11px] opacity-80">
                                    ({formatSecondsToMMSS(p.timeLeft)})
                                  </span>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-500/10 border border-neutral-500/20 text-neutral-500 text-xs">
                                  <Circle className="w-2 h-2" />
                                  <span>Ready</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 2: Weekly Leaderboard / Friends Comparison */}
            {activeTab === 'leaderboard' && (
              <div className="p-6 space-y-6">
                <div>
                  <h4 className="text-sm font-semibold">Weekly Focused Hours Comparison</h4>
                  <p className="text-xs opacity-70 mt-0.5">
                    Total time dedicated to deep work this week by room members.
                  </p>
                </div>

                {/* Leaderboard Table / Roster */}
                <div className="space-y-2">
                  {leaderboard.length === 0 ? (
                    <div className={`p-8 text-center rounded-2xl border ${theme.border} opacity-60 text-sm`}>
                      No weekly hours recorded yet. Complete focus sessions to climb the ranks!
                    </div>
                  ) : (
                    leaderboard.map((entry, index) => {
                      const isYou = entry.id === profile.id;
                      const isLive = participants.some((p) => p.id === entry.id);

                      // Rank medals
                      let rankBadge = (
                        <span className="w-6 text-center text-xs font-mono font-bold opacity-60">
                          #{index + 1}
                        </span>
                      );
                      if (index === 0) {
                        rankBadge = (
                          <div className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-400 flex items-center justify-center text-xs font-bold">
                            🥇
                          </div>
                        );
                      } else if (index === 1) {
                        rankBadge = (
                          <div className="w-6 h-6 rounded-full bg-slate-400/20 text-slate-600 dark:text-slate-300 flex items-center justify-center text-xs font-bold">
                            🥈
                          </div>
                        );
                      } else if (index === 2) {
                        rankBadge = (
                          <div className="w-6 h-6 rounded-full bg-amber-700/20 text-amber-800 dark:text-amber-600 flex items-center justify-center text-xs font-bold">
                            🥉
                          </div>
                        );
                      }

                      return (
                        <div
                          key={entry.id}
                          className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                            isYou
                              ? 'border-[#7D8471] bg-[#7D8471]/10 shadow-xs'
                              : `${theme.border} ${theme.surface}`
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {rankBadge}

                            <div
                              className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0"
                              style={{ backgroundColor: entry.avatarColor }}
                            >
                              {entry.name.slice(0, 2).toUpperCase()}
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-semibold truncate">{entry.name}</span>
                                {isYou && (
                                  <span className="text-[10px] font-medium px-1.5 py-0.2 rounded-full bg-[#7D8471]/20 text-[#7D8471]">
                                    You
                                  </span>
                                )}
                                {isLive && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Online now" />
                                )}
                              </div>
                              <div className="text-xs opacity-70 flex items-center gap-2">
                                <span>{formatMinutes(entry.weeklyMinutes)} total</span>
                                <span>•</span>
                                <span className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-medium">
                                  <Flame className="w-2.5 h-2.5 fill-current" />
                                  {entry.streakDays}d streak
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Weekly Hours highlight */}
                          <div className="text-right shrink-0">
                            <div className="text-sm font-bold font-mono-numbers text-[#7D8471]">
                              {formatMinutes(entry.weeklyMinutes)}
                            </div>
                            <div className="text-[10px] opacity-60">this week</div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: Profile customization */}
            {activeTab === 'profile' && (
              <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
                <div>
                  <h4 className="text-sm font-semibold">Your Study Room Persona</h4>
                  <p className="text-xs opacity-70 mt-0.5">
                    Choose the nickname and avatar color your study partners see.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider opacity-80">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    maxLength={25}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-hidden focus:ring-2 focus:ring-[#7D8471] ${theme.border} ${theme.surface}`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider opacity-80">
                    Avatar Accent Color
                  </label>
                  <div className="flex gap-2 flex-wrap">
                    {AVATAR_COLORS.map((col) => (
                      <button
                        type="button"
                        key={col}
                        onClick={() => setSelectedColor(col)}
                        className={`w-9 h-9 rounded-full transition-all cursor-pointer flex items-center justify-center ${
                          selectedColor === col ? 'ring-3 ring-offset-2 ring-[#7D8471] scale-110' : ''
                        }`}
                        style={{ backgroundColor: col }}
                      >
                        {selectedColor === col && <Check className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#7D8471] text-white text-sm font-medium hover:bg-[#6e7463] transition-all cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
