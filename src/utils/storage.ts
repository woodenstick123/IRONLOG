import { DEFAULT_EXERCISES } from '../data/defaultExercises';
import {
  Exercise,
  MuscleGroupId,
  PersonalRecord,
  StoredWorkoutState,
  WorkoutHistoryEntry,
} from '../types/workout';

const STORAGE_KEY = 'ironlog_workout_tracker_v1';
const VALID_CATEGORIES: MuscleGroupId[] = ['chest', 'back', 'legs', 'shoulders_arms', 'custom'];

export interface LoadedWorkoutData {
  activeTab: MuscleGroupId;
  exercises: Exercise[];
  defaultRestSeconds: number;
  soundEnabled: boolean;
  history: WorkoutHistoryEntry[];
  bestRecords: Record<string, PersonalRecord>;
}

export function sanitizeImportedData(parsed: Partial<StoredWorkoutState>): LoadedWorkoutData {
  const activeTab: MuscleGroupId =
    parsed.activeTab && VALID_CATEGORIES.includes(parsed.activeTab) ? parsed.activeTab : 'chest';

  let exercises: Exercise[] = DEFAULT_EXERCISES;
  if (Array.isArray(parsed.exercises) && parsed.exercises.length > 0) {
    const sanitized: Exercise[] = parsed.exercises
      .filter((ex): ex is Exercise => Boolean(ex && typeof ex.id === 'string' && typeof ex.name === 'string'))
      .map((ex) => ({
        id: ex.id,
        category: VALID_CATEGORIES.includes(ex.category) ? ex.category : 'custom',
        name: ex.name,
        englishName: typeof ex.englishName === 'string' ? ex.englishName : undefined,
        note: typeof ex.note === 'string' ? ex.note : undefined,
        targetSets: typeof ex.targetSets === 'number' && ex.targetSets > 0 ? ex.targetSets : ex.sets?.length || 4,
        isCustom: Boolean(ex.isCustom),
        sets:
          Array.isArray(ex.sets) && ex.sets.length > 0
            ? ex.sets.map((s, idx) => ({
                id: typeof s.id === 'string' ? s.id : `${ex.id}-set-${idx + 1}`,
                weight: typeof s.weight === 'number' && Number.isFinite(s.weight) && s.weight >= 0 ? s.weight : 0,
                reps: typeof s.reps === 'number' && Number.isFinite(s.reps) && s.reps >= 0 ? s.reps : 0,
                completed: Boolean(s.completed),
                completedAt: typeof s.completedAt === 'number' ? s.completedAt : undefined,
              }))
            : [
                { id: `${ex.id}-set-1`, weight: 20, reps: 10, completed: false },
                { id: `${ex.id}-set-2`, weight: 20, reps: 10, completed: false },
                { id: `${ex.id}-set-3`, weight: 20, reps: 10, completed: false },
                { id: `${ex.id}-set-4`, weight: 20, reps: 10, completed: false },
              ],
      }));

    if (sanitized.length > 0) {
      exercises = sanitized;
    }
  }

  const defaultRestSeconds =
    typeof parsed.defaultRestSeconds === 'number' &&
    parsed.defaultRestSeconds >= 15 &&
    parsed.defaultRestSeconds <= 600
      ? parsed.defaultRestSeconds
      : 60;

  const soundEnabled = typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;

  const history: WorkoutHistoryEntry[] = Array.isArray(parsed.history)
    ? parsed.history.filter(
        (h): h is WorkoutHistoryEntry =>
          Boolean(h && typeof h.id === 'string' && typeof h.date === 'string' && typeof h.totalVolume === 'number')
      )
    : [];

  const bestRecords: Record<string, PersonalRecord> = {};
  if (parsed.bestRecords && typeof parsed.bestRecords === 'object') {
    for (const [key, rec] of Object.entries(parsed.bestRecords)) {
      if (rec && typeof rec.weight === 'number' && typeof rec.reps === 'number') {
        bestRecords[key] = {
          weight: rec.weight,
          reps: rec.reps,
          updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : new Date().toISOString(),
        };
      }
    }
  }

  return {
    activeTab,
    exercises,
    defaultRestSeconds,
    soundEnabled,
    history,
    bestRecords,
  };
}

export function loadWorkoutState(): LoadedWorkoutData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        activeTab: 'chest',
        exercises: DEFAULT_EXERCISES,
        defaultRestSeconds: 60,
        soundEnabled: true,
        history: [],
        bestRecords: {},
      };
    }

    const parsed = JSON.parse(raw) as Partial<StoredWorkoutState>;
    return sanitizeImportedData(parsed);
  } catch {
    return {
      activeTab: 'chest',
      exercises: DEFAULT_EXERCISES,
      defaultRestSeconds: 60,
      soundEnabled: true,
      history: [],
      bestRecords: {},
    };
  }
}

export function saveWorkoutState(data: LoadedWorkoutData): void {
  try {
    const payload: StoredWorkoutState = {
      version: 2,
      activeTab: data.activeTab,
      exercises: data.exercises,
      defaultRestSeconds: data.defaultRestSeconds,
      soundEnabled: data.soundEnabled,
      history: data.history,
      bestRecords: data.bestRecords,
      lastUpdated: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private mode errors silently
  }
}
