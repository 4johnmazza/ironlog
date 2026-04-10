import { DAYS } from './days';

const KEYS = {
  logs: 'wt_logs',
  active: 'wt_active',
  prs: 'wt_prs',
  customDays: 'wt_custom_days',
  exerciseCache: 'wt_exercise_cache',
};

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

export function getLogs() {
  return read(KEYS.logs) || [];
}

export function saveLogs(logs) {
  write(KEYS.logs, logs);
  rebuildPRs(logs);
}

export function getActive() {
  return read(KEYS.active);
}

export function saveActive(data) {
  write(KEYS.active, data);
}

export function clearActive() {
  localStorage.removeItem(KEYS.active);
}

export function getPRs() {
  return read(KEYS.prs) || {};
}

export function rebuildPRs(logs) {
  const prs = {};
  for (const log of logs) {
    for (const [exName, sets] of Object.entries(log.sets || {})) {
      for (const s of sets) {
        const w = Number(s.w) || 0;
        if (!prs[exName] || w > prs[exName].weight) {
          prs[exName] = { weight: w, reps: s.r, date: log.date };
        }
      }
    }
  }
  write(KEYS.prs, prs);
  return prs;
}

export function getExerciseHistory(exerciseName) {
  const logs = getLogs();
  const sessions = [];
  for (const log of logs) {
    const sets = log.sets?.[exerciseName];
    if (sets && sets.length > 0) {
      const topSet = sets.reduce((best, s) => (Number(s.w) > Number(best.w) ? s : best), sets[0]);
      sessions.push({
        date: log.date,
        topWeight: Number(topSet.w),
        topReps: topSet.r,
        totalSets: sets.length,
      });
    }
  }
  return sessions.sort((a, b) => new Date(a.date) - new Date(b.date));
}

// --- Custom workout days ---

export function getWorkoutDays() {
  return read(KEYS.customDays) || DAYS;
}

export function saveWorkoutDays(days) {
  write(KEYS.customDays, days);
}

export function resetWorkoutDays() {
  localStorage.removeItem(KEYS.customDays);
}

// --- Exercise API cache (7-day TTL) ---

const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;

export function getExerciseCache(muscleGroup) {
  const cache = read(KEYS.exerciseCache) || {};
  const entry = cache[muscleGroup];
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) return null;
  return entry.exercises;
}

export function saveExerciseCache(muscleGroup, exercises) {
  const cache = read(KEYS.exerciseCache) || {};
  cache[muscleGroup] = { timestamp: Date.now(), exercises };
  write(KEYS.exerciseCache, cache);
}

export function getAllExerciseNames() {
  const logs = getLogs();
  const names = new Set();
  for (const log of logs) {
    for (const name of Object.keys(log.sets || {})) {
      names.add(name);
    }
  }
  return [...names].sort();
}
