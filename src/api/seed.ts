import type { Practice, PracticeCategory, Rating } from '@/types/practice';

/**
 * Deterministic seed data. We generate 120 practices so the list comfortably
 * exceeds the "100+ items" performance bar, while keeping the data stable across
 * reloads within a session (a seeded PRNG, not Math.random).
 */

type Template = { title: string; description: string; duration: number };

const TEMPLATES: Record<PracticeCategory, Template[]> = {
  movement: [
    { title: 'Morning Mobility Flow', description: 'A gentle full-body sequence to loosen joints and wake up the spine before the day begins.', duration: 10 },
    { title: 'Desk Reset Stretch', description: 'Counter hours of sitting with shoulder, hip, and neck releases you can do anywhere.', duration: 6 },
    { title: 'Sun Salutations', description: 'Five rounds linking breath to movement to build warmth and steady focus.', duration: 12 },
    { title: 'Walking Meditation', description: 'A slow, attentive walk where each step is the object of attention.', duration: 15 },
    { title: 'Hip Opener Series', description: 'Deep, supported stretches to undo tension stored in the hips and lower back.', duration: 18 },
  ],
  breath: [
    { title: 'Box Breathing', description: 'Four-count inhale, hold, exhale, hold — a reset for the nervous system.', duration: 5 },
    { title: 'Coherent Breathing', description: 'Slow breathing at six breaths per minute to settle heart-rate variability.', duration: 8 },
    { title: 'Extended Exhale', description: 'Lengthen the out-breath to gently down-shift into a calmer state.', duration: 6 },
    { title: 'Alternate Nostril', description: 'A balancing pranayama practice to quiet a busy mind.', duration: 7 },
    { title: 'Three-Part Breath', description: 'Fill the belly, ribs, and chest in sequence to deepen each breath.', duration: 9 },
  ],
  reflection: [
    { title: 'Gratitude Journal', description: 'Name three specific things from today and why they mattered to you.', duration: 8 },
    { title: 'Evening Review', description: 'A short, honest look back at the day — what served you, what to adjust.', duration: 10 },
    { title: 'Intention Setting', description: 'Choose one word and one action to anchor the hours ahead.', duration: 5 },
    { title: 'Loving-Kindness', description: 'Direct warm, well-wishing phrases toward yourself and then outward.', duration: 12 },
    { title: 'Thought Labeling', description: 'Notice and name passing thoughts without following them.', duration: 7 },
  ],
  rest: [
    { title: 'Body Scan', description: 'Move attention slowly head-to-toe, releasing each area as you go.', duration: 14 },
    { title: 'Yoga Nidra', description: 'A guided lying-down practice for deep, conscious rest.', duration: 20 },
    { title: 'Progressive Relaxation', description: 'Tense and release muscle groups to discharge held stress.', duration: 12 },
    { title: 'Restorative Hold', description: 'A single supported posture held long enough for the body to truly let go.', duration: 16 },
    { title: 'Wind-Down Ritual', description: 'Dim, slow, and screen-free — prepare the mind and body for sleep.', duration: 10 },
  ],
};

const CATEGORIES = Object.keys(TEMPLATES) as PracticeCategory[];

/** Tiny deterministic PRNG (mulberry32) so the dataset is identical every run. */
function mulberry32(seed: number) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TOTAL = 120;

export function generatePractices(): Practice[] {
  const rand = mulberry32(20260627);
  const out: Practice[] = [];

  for (let i = 0; i < TOTAL; i += 1) {
    const category = CATEGORIES[i % CATEGORIES.length] as PracticeCategory;
    const templates = TEMPLATES[category];
    const template = templates[Math.floor(rand() * templates.length)] as Template;

    // ~30% start completed, and completed ones usually carry a rating, so the
    // Summary screen has meaningful derived state from first launch.
    const completed = rand() < 0.3;
    const rating: Rating | null =
      completed && rand() < 0.8 ? ((Math.floor(rand() * 5) + 1) as Rating) : null;

    out.push({
      id: `practice-${i + 1}`,
      title: template.title,
      description: template.description,
      duration_minutes: template.duration,
      category,
      completed_today: completed,
      rating,
    });
  }

  return out;
}
