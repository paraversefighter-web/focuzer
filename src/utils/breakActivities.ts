import { BreakActivity } from '../types';

export const BREAK_ACTIVITIES: BreakActivity[] = [
  {
    id: 'hydrate-water',
    title: 'Drink a full glass of water',
    tagline: 'Hydrate your brain to boost cognitive sharpness for the next session.',
    iconName: 'Droplet',
    category: 'hydrate',
    durationSeconds: 30,
  },
  {
    id: 'stretch-shoulders',
    title: 'Neck & shoulder rolls',
    tagline: 'Gently roll shoulders backwards 5 times and ease neck tension.',
    iconName: 'Activity',
    category: 'stretch',
    durationSeconds: 45,
  },
  {
    id: 'eyes-202020',
    title: 'Rest your eyes (20-20-20 rule)',
    tagline: 'Gaze at an object at least 20 feet away for 20 seconds to relieve strain.',
    iconName: 'Eye',
    category: 'eyes',
    durationSeconds: 20,
  },
  {
    id: 'movement-walk',
    title: 'Stand up & light movement',
    tagline: 'Step away from your desk, stretch your legs, and activate blood flow.',
    iconName: 'Footprints',
    category: 'movement',
    durationSeconds: 60,
  },
  {
    id: 'breathe-calm',
    title: '5 deep box breaths',
    tagline: 'Inhale 4s, hold 4s, exhale 4s, hold 4s. Instantly soothes the nervous system.',
    iconName: 'Wind',
    category: 'breathe',
    durationSeconds: 60,
  },
  {
    id: 'stretch-wrists',
    title: 'Wrist & hand stretches',
    tagline: 'Extend arms forward and gently flex fingers back to prevent keyboard fatigue.',
    iconName: 'Activity',
    category: 'stretch',
    durationSeconds: 30,
  },
  {
    id: 'mind-window',
    title: 'Look out the window',
    tagline: 'Observe the sky, trees, or distant horizon to reset cognitive fatigue.',
    iconName: 'Sun',
    category: 'mind',
    durationSeconds: 45,
  },
  {
    id: 'hydrate-tea',
    title: 'Sip warm tea or herbal infusion',
    tagline: 'Enjoy a soothing sensory ritual before your next period of concentrated work.',
    iconName: 'Droplet',
    category: 'hydrate',
    durationSeconds: 60,
  },
];

export function getRandomBreakActivity(excludeId?: string): BreakActivity {
  const pool = excludeId
    ? BREAK_ACTIVITIES.filter((a) => a.id !== excludeId)
    : BREAK_ACTIVITIES;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] || BREAK_ACTIVITIES[0];
}
