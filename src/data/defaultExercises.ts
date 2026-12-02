import { Exercise, MuscleGroupId, WorkoutSet } from '../types/workout';

function createDefaultSets(count: number, defaultWeight: number, defaultReps: number, prefix: string): WorkoutSet[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `${prefix}-set-${idx + 1}`,
    weight: defaultWeight,
    reps: defaultReps,
    completed: false,
  }));
}

export const DEFAULT_EXERCISES: Exercise[] = [
  // 胸部 Chest (4 exercises, 4 sets each)
  {
    id: 'chest-barbell-bench',
    category: 'chest',
    name: '槓鈴臥推',
    englishName: 'Barbell Bench Press',
    targetSets: 4,
    sets: createDefaultSets(4, 60, 10, 'chest-barbell-bench'),
  },
  {
    id: 'chest-incline-db',
    category: 'chest',
    name: '上斜啞鈴臥推',
    englishName: 'Incline Dumbbell Press',
    targetSets: 4,
    sets: createDefaultSets(4, 22.5, 10, 'chest-incline-db'),
  },
  {
    id: 'chest-cable-fly',
    category: 'chest',
    name: '夾胸飛鳥',
    englishName: 'Cable Chest Fly',
    targetSets: 4,
    sets: createDefaultSets(4, 15, 12, 'chest-cable-fly'),
  },
  {
    id: 'chest-dips',
    category: 'chest',
    name: '雙槓臂屈伸',
    englishName: 'Weighted Chest Dips',
    targetSets: 4,
    sets: createDefaultSets(4, 10, 10, 'chest-dips'),
  },

  // 背部 Back (4 exercises, 4 sets each)
  {
    id: 'back-pull-up',
    category: 'back',
    name: '引體向上',
    englishName: 'Pull-Ups',
    targetSets: 4,
    sets: createDefaultSets(4, 65, 8, 'back-pull-up'),
  },
  {
    id: 'back-barbell-row',
    category: 'back',
    name: '槓鈴俯身划船',
    englishName: 'Barbell Bent-Over Row',
    targetSets: 4,
    sets: createDefaultSets(4, 55, 10, 'back-barbell-row'),
  },
  {
    id: 'back-lat-pulldown',
    category: 'back',
    name: '坐姿滑輪下拉',
    englishName: 'Lat Pulldown',
    targetSets: 4,
    sets: createDefaultSets(4, 50, 12, 'back-lat-pulldown'),
  },
  {
    id: 'back-seated-row',
    category: 'back',
    name: '坐姿器械划船',
    englishName: 'Seated Cable Row',
    targetSets: 4,
    sets: createDefaultSets(4, 45, 12, 'back-seated-row'),
  },

  // 腿部 Legs (4 exercises, 4 sets each)
  {
    id: 'legs-barbell-squat',
    category: 'legs',
    name: '槓鈴深蹲',
    englishName: 'Barbell Back Squat',
    targetSets: 4,
    sets: createDefaultSets(4, 80, 8, 'legs-barbell-squat'),
  },
  {
    id: 'legs-rdl',
    category: 'legs',
    name: '羅馬尼亞硬舉',
    englishName: 'Romanian Deadlift',
    targetSets: 4,
    sets: createDefaultSets(4, 70, 10, 'legs-rdl'),
  },
  {
    id: 'legs-leg-press',
    category: 'legs',
    name: '斜躺腿推舉',
    englishName: '45° Leg Press',
    targetSets: 4,
    sets: createDefaultSets(4, 120, 12, 'legs-leg-press'),
  },
  {
    id: 'legs-leg-extension',
    category: 'legs',
    name: '坐姿腿屈伸',
    englishName: 'Leg Extension',
    targetSets: 4,
    sets: createDefaultSets(4, 40, 15, 'legs-leg-extension'),
  },

  // 肩臂 Shoulders/Arms (4 exercises, 4 sets each)
  {
    id: 'sa-db-shoulder-press',
    category: 'shoulders_arms',
    name: '啞鈴肩推',
    englishName: 'Dumbbell Shoulder Press',
    targetSets: 4,
    sets: createDefaultSets(4, 18, 10, 'sa-db-shoulder-press'),
  },
  {
    id: 'sa-lateral-raise',
    category: 'shoulders_arms',
    name: '啞鈴側平舉',
    englishName: 'Dumbbell Lateral Raise',
    targetSets: 4,
    sets: createDefaultSets(4, 8, 15, 'sa-lateral-raise'),
  },
  {
    id: 'sa-barbell-curl',
    category: 'shoulders_arms',
    name: '槓鈴二頭彎舉',
    englishName: 'Barbell Bicep Curl',
    targetSets: 4,
    sets: createDefaultSets(4, 25, 12, 'sa-barbell-curl'),
  },
  {
    id: 'sa-tricep-pushdown',
    category: 'shoulders_arms',
    name: '繩索三頭下壓',
    englishName: 'Tricep Rope Pushdown',
    targetSets: 4,
    sets: createDefaultSets(4, 22.5, 12, 'sa-tricep-pushdown'),
  },
];

export function getCategoryLabel(category: MuscleGroupId): string {
  switch (category) {
    case 'chest':
      return '胸部 Chest';
    case 'back':
      return '背部 Back';
    case 'legs':
      return '腿部 Legs';
    case 'shoulders_arms':
      return '肩臂 Shoulders/Arms';
    case 'custom':
      return '自訂菜單';
  }
}
