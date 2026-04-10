import { getExerciseCache, saveExerciseCache } from '../data/storage';

const API_HOST = 'exercisedb.p.rapidapi.com';
const API_BASE = `https://${API_HOST}`;

// ExerciseDB uses these body part values
const BODY_PART_MAP = {
  Chest: 'chest',
  Back: 'back',
  Shoulders: 'shoulders',
  Biceps: 'upper arms',
  Triceps: 'upper arms',
  Quads: 'upper legs',
  Hamstrings: 'upper legs',
  Glutes: 'upper legs',
  Core: 'waist',
  Calves: 'lower legs',
};

// Target muscle filters for groups that share a body part
const TARGET_FILTER = {
  Biceps: ['biceps'],
  Triceps: ['triceps'],
  Quads: ['quads'],
  Hamstrings: ['hamstrings'],
  Glutes: ['glutes'],
};

export const MUSCLE_GROUPS = Object.keys(BODY_PART_MAP);

export async function fetchExercisesByMuscle(muscleGroup) {
  // Check cache first
  const cached = getExerciseCache(muscleGroup);
  if (cached) return { exercises: cached, error: false };

  const apiKey = import.meta.env.VITE_RAPIDAPI_KEY;
  if (!apiKey) {
    return { exercises: [], error: true, message: 'API key not configured' };
  }

  const bodyPart = BODY_PART_MAP[muscleGroup];
  if (!bodyPart) {
    return { exercises: [], error: true, message: 'Unknown muscle group' };
  }

  try {
    const res = await fetch(`${API_BASE}/exercises/bodyPart/${bodyPart}?limit=100`, {
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': API_HOST,
      },
    });

    if (!res.ok) throw new Error(`API error: ${res.status}`);

    let data = await res.json();

    // Filter by target muscle if needed
    const targets = TARGET_FILTER[muscleGroup];
    if (targets) {
      data = data.filter((ex) => targets.includes(ex.target));
    }

    const exercises = data.map((ex) => ({
      id: ex.id,
      name: ex.name.replace(/\b\w/g, (c) => c.toUpperCase()),
      gifUrl: ex.gifUrl,
      bodyPart: ex.bodyPart,
      target: ex.target,
      equipment: ex.equipment,
    }));

    saveExerciseCache(muscleGroup, exercises);
    return { exercises, error: false };
  } catch (err) {
    // Try stale cache as fallback
    const stale = getExerciseCache(muscleGroup);
    if (stale) return { exercises: stale, error: false };
    return { exercises: [], error: true, message: err.message };
  }
}
