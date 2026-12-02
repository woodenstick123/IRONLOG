export type MuscleGroupId = 'chest' | 'back' | 'legs' | 'shoulders_arms' | 'custom';

export interface MuscleGroupTab {
  id: MuscleGroupId;
  label: string;
  shortLabel: string;
  englishLabel: string;
}

export interface WorkoutSet {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
  completedAt?: number;
}

export interface Exercise {
  id: string;
  category: MuscleGroupId;
  name: string;
  englishName?: string;
  note?: string;
  targetSets: number;
  sets: WorkoutSet[];
  isCustom?: boolean;
}

export interface PersonalRecord {
  weight: number;
  reps: number;
  updatedAt: string;
}

export interface WorkoutHistoryExerciseSummary {
  name: string;
  category: MuscleGroupId;
  completedSets: number;
  maxWeight: number;
  volume: number;
}

export interface WorkoutHistoryEntry {
  id: string;
  date: string;
  totalVolume: number;
  completedSets: number;
  categories: MuscleGroupId[];
  exercises: WorkoutHistoryExerciseSummary[];
}

export interface StoredWorkoutState {
  version: number;
  activeTab: MuscleGroupId;
  exercises: Exercise[];
  defaultRestSeconds: number;
  soundEnabled: boolean;
  history: WorkoutHistoryEntry[];
  bestRecords: Record<string, PersonalRecord>;
  lastUpdated: string;
}

export const MUSCLE_GROUP_TABS: MuscleGroupTab[] = [
  { id: 'chest', label: '胸部 Chest', shortLabel: '胸部', englishLabel: 'Chest' },
  { id: 'back', label: '背部 Back', shortLabel: '背部', englishLabel: 'Back' },
  { id: 'legs', label: '腿部 Legs', shortLabel: '腿部', englishLabel: 'Legs' },
  { id: 'shoulders_arms', label: '肩臂 Shoulders/Arms', shortLabel: '肩臂', englishLabel: 'Shoulders/Arms' },
  { id: 'custom', label: '自訂菜單', shortLabel: '自訂', englishLabel: 'Custom' },
];
