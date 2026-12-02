export interface UserProfile {
  id: string;
  name: string;
  avatarColor: string;
}

const USER_KEY = 'study_timer_user_profile_v1';
const RECENT_ROOMS_KEY = 'study_timer_recent_rooms_v1';

const AVATAR_COLORS = [
  '#7D8471', // Sage
  '#4A6B82', // Ocean
  '#9E5D4E', // Terracotta
  '#5C7359', // Forest
  '#A3753E', // Amber
  '#685A75', // Lavender
  '#4E727A', // Teal
];

export function getUserProfile(): UserProfile {
  try {
    const saved = localStorage.getItem(USER_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {}

  const randomColor = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const profile: UserProfile = {
    id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: `Focus Partner #${randomSuffix}`,
    avatarColor: randomColor,
  };
  saveUserProfile(profile);
  return profile;
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(profile));
  } catch {}
}

export function getRecentRooms(): string[] {
  try {
    const saved = localStorage.getItem(RECENT_ROOMS_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return [];
}

export function addRecentRoom(roomId: string): void {
  try {
    const current = getRecentRooms().filter((r) => r !== roomId);
    const updated = [roomId, ...current].slice(0, 5);
    localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(updated));
  } catch {}
}

export function generateRoomCode(): string {
  const adjectives = ['quiet', 'deep', 'calm', 'zen', 'steady', 'flow', 'silent', 'bright'];
  const nouns = ['library', 'grove', 'sanctuary', 'nook', 'haven', 'studio', 'cabin', 'space'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(10 + Math.random() * 90);
  return `${adj}-${noun}-${num}`;
}
