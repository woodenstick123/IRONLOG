import { ChevronsDownUp, ChevronsUpDown, Dumbbell, Plus, Timer } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AddExerciseModal } from './components/AddExerciseModal';
import { ExerciseCard } from './components/ExerciseCard';
import { HistoryModal } from './components/HistoryModal';
import { RestFloatingTimer } from './components/RestFloatingTimer';
import { SessionSummary } from './components/SessionSummary';
import { getCategoryLabel } from './data/defaultExercises';
import {
  Exercise,
  MUSCLE_GROUP_TABS,
  MuscleGroupId,
  PersonalRecord,
  StoredWorkoutState,
  WorkoutHistoryEntry,
  WorkoutHistoryExerciseSummary,
} from './types/workout';
import { playRestCompleteTone } from './utils/audio';
import { loadWorkoutState, sanitizeImportedData, saveWorkoutState } from './utils/storage';

const REST_PRESETS = [60, 90, 120] as const;

export default function App() {
  const initial = useMemo(() => loadWorkoutState(), []);

  const [activeTab, setActiveTab] = useState<MuscleGroupId>(initial.activeTab);
  const [exercises, setExercises] = useState<Exercise[]>(initial.exercises);
  const [defaultRestSeconds, setDefaultRestSeconds] = useState<number>(initial.defaultRestSeconds);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(initial.soundEnabled);
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>(initial.history);
  const [bestRecords, setBestRecords] = useState<Record<string, PersonalRecord>>(initial.bestRecords);

  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const firstInActive = initial.exercises.find((ex) => ex.category === initial.activeTab);
    return firstInActive ? { [firstInActive.id]: true } : {};
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  // Rest Floating Timer State
  const [timerVisible, setTimerVisible] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(initial.defaultRestSeconds);
  const [totalSeconds, setTotalSeconds] = useState(initial.defaultRestSeconds);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const [timerExerciseName, setTimerExerciseName] = useState('');

  // Persist everything to LocalStorage automatically
  useEffect(() => {
    saveWorkoutState({
      activeTab,
      exercises,
      defaultRestSeconds,
      soundEnabled,
      history,
      bestRecords,
    });
  }, [activeTab, exercises, defaultRestSeconds, soundEnabled, history, bestRecords]);

  // Countdown tick effect
  useEffect(() => {
    if (!timerVisible || !timerRunning || timerFinished) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          if (soundEnabled) {
            playRestCompleteTone();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [timerVisible, timerRunning, timerFinished, soundEnabled]);

  const currentExercises = useMemo(
    () => exercises.filter((ex) => ex.category === activeTab),
    [exercises, activeTab]
  );

  const allCurrentExpanded =
    currentExercises.length > 0 && currentExercises.every((ex) => Boolean(expandedIds[ex.id]));

  const startRestTimer = (exerciseName: string, duration = defaultRestSeconds) => {
    setTimerVisible(true);
    setSecondsLeft(duration);
    setTotalSeconds(duration);
    setTimerRunning(true);
    setTimerFinished(false);
    setTimerExerciseName(exerciseName);
  };

  const handleToggleExpand = (exerciseId: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [exerciseId]: !prev[exerciseId],
    }));
  };

  const handleToggleAllCurrent = () => {
    const nextValue = !allCurrentExpanded;
    setExpandedIds((prev) => {
      const updated = { ...prev };
      for (const ex of currentExercises) {
        updated[ex.id] = nextValue;
      }
      return updated;
    });
  };

  const handleUpdateSetValue = (
    exerciseId: string,
    setId: string,
    field: 'weight' | 'reps',
    value: number
  ) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: value } : s)),
        };
      })
    );
  };

  const handleToggleSetComplete = (exerciseId: string, setId: string) => {
    let completedMeta: { exerciseId: string; exerciseName: string; weight: number; reps: number } | null = null;

    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => {
            if (s.id !== setId) return s;
            const nextCompleted = !s.completed;
            if (nextCompleted) {
              completedMeta = {
                exerciseId: ex.id,
                exerciseName: ex.name,
                weight: s.weight,
                reps: s.reps,
              };
            }
            return {
              ...s,
              completed: nextCompleted,
              completedAt: nextCompleted ? Date.now() : undefined,
            };
          }),
        };
      })
    );

    if (completedMeta) {
      const meta = completedMeta as {
        exerciseId: string;
        exerciseName: string;
        weight: number;
        reps: number;
      };
      startRestTimer(meta.exerciseName);

      if (meta.weight > 0 && meta.reps > 0) {
        setBestRecords((prev) => {
          const existing = prev[meta.exerciseId];
          const isNewBest =
            !existing ||
            meta.weight > existing.weight ||
            (meta.weight === existing.weight && meta.reps > existing.reps);
          if (!isNewBest) return prev;
          return {
            ...prev,
            [meta.exerciseId]: {
              weight: meta.weight,
              reps: meta.reps,
              updatedAt: new Date().toISOString(),
            },
          };
        });
      }
    }
  };

  const handleSyncFirstSet = (exerciseId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId || ex.sets.length < 2) return ex;
        const first = ex.sets[0];
        return {
          ...ex,
          sets: ex.sets.map((s, idx) =>
            idx === 0 || s.completed ? s : { ...s, weight: first.weight, reps: first.reps }
          ),
        };
      })
    );
  };

  const handleUpdateNote = (exerciseId: string, note: string) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === exerciseId ? { ...ex, note } : ex))
    );
  };

  const handleAddSet = (exerciseId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const lastSet = ex.sets[ex.sets.length - 1];
        const newSet = {
          id: `${ex.id}-set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          weight: lastSet ? lastSet.weight : 20,
          reps: lastSet ? lastSet.reps : 10,
          completed: false,
        };
        const updatedSets = [...ex.sets, newSet];
        return {
          ...ex,
          targetSets: Math.max(ex.targetSets, updatedSets.length),
          sets: updatedSets,
        };
      })
    );
  };

  const handleRemoveLastSet = (exerciseId: string) => {
    setExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId || ex.sets.length <= 1) return ex;
        const updatedSets = ex.sets.slice(0, -1);
        return {
          ...ex,
          targetSets: Math.min(ex.targetSets, updatedSets.length),
          sets: updatedSets,
        };
      })
    );
  };

  const handleAddCustomExercise = (payload: {
    name: string;
    englishName?: string;
    category: MuscleGroupId;
    targetSets: number;
    defaultWeight: number;
    defaultReps: number;
  }) => {
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const sets = Array.from({ length: payload.targetSets }, (_, idx) => ({
      id: `${id}-set-${idx + 1}`,
      weight: payload.defaultWeight,
      reps: payload.defaultReps,
      completed: false,
    }));

    const newExercise: Exercise = {
      id,
      category: payload.category,
      name: payload.name,
      englishName: payload.englishName,
      targetSets: payload.targetSets,
      sets,
      isCustom: true,
    };

    setExercises((prev) => [...prev, newExercise]);
    setActiveTab(payload.category);
    setExpandedIds((prev) => ({ ...prev, [id]: true }));
  };

  const handleDeleteExercise = (exerciseId: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== exerciseId));
  };

  const handleResetToday = () => {
    setExercises((prev) =>
      prev.map((ex) => ({
        ...ex,
        sets: ex.sets.map((s) => ({
          ...s,
          completed: false,
          completedAt: undefined,
        })),
      }))
    );
    setTimerVisible(false);
    setTimerRunning(false);
    setTimerFinished(false);
  };

  const handleSaveSession = () => {
    const summaries: WorkoutHistoryExerciseSummary[] = [];
    const categorySet = new Set<MuscleGroupId>();
    let totalVolume = 0;
    let totalCompleted = 0;

    for (const ex of exercises) {
      const doneSets = ex.sets.filter((s) => s.completed);
      if (doneSets.length === 0) continue;

      let exVol = 0;
      let maxWeight = 0;
      for (const s of doneSets) {
        exVol += Math.max(0, s.weight) * Math.max(0, s.reps);
        if (s.weight > maxWeight) maxWeight = s.weight;
      }

      totalVolume += exVol;
      totalCompleted += doneSets.length;
      categorySet.add(ex.category);
      summaries.push({
        name: ex.name,
        category: ex.category,
        completedSets: doneSets.length,
        maxWeight,
        volume: exVol,
      });
    }

    if (totalCompleted === 0) return;

    const newEntry: WorkoutHistoryEntry = {
      id: `session-${Date.now()}`,
      date: new Date().toISOString(),
      totalVolume,
      completedSets: totalCompleted,
      categories: Array.from(categorySet),
      exercises: summaries,
    };

    setHistory((prev) => [newEntry, ...prev].slice(0, 100));
  };

  const handleDeleteHistoryEntry = (id: string) => {
    setHistory((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleExportBackup = () => {
    const payload: StoredWorkoutState = {
      version: 2,
      activeTab,
      exercises,
      defaultRestSeconds,
      soundEnabled,
      history,
      bestRecords,
      lastUpdated: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ironlog-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (parsed: Partial<StoredWorkoutState>): boolean => {
    if (!parsed || !Array.isArray(parsed.exercises)) return false;
    const clean = sanitizeImportedData(parsed);
    setActiveTab(clean.activeTab);
    setExercises(clean.exercises);
    setDefaultRestSeconds(clean.defaultRestSeconds);
    setSoundEnabled(clean.soundEnabled);
    setHistory(clean.history);
    setBestRecords(clean.bestRecords);
    return true;
  };

  const handleTimerAdd30 = () => {
    setSecondsLeft((prev) => prev + 30);
    setTotalSeconds((prev) => (timerFinished ? 30 : prev + 30));
    if (timerFinished) {
      setTimerFinished(false);
      setTimerRunning(true);
    }
  };

  const handleTimerTogglePause = () => {
    if (timerFinished) return;
    setTimerRunning((prev) => !prev);
  };

  const handleTimerSkip = () => {
    setTimerVisible(false);
    setTimerRunning(false);
    setTimerFinished(false);
  };

  const currentTabCompletedSets = currentExercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );
  const currentTabTotalSets = currentExercises.reduce((sum, ex) => sum + ex.sets.length, 0);

  return (
    <div className="min-h-screen bg-[#121212] text-zinc-100 flex flex-col">
      {/* Top Bar (3-zone layout, single-line controls) */}
      <header className="border-b border-white/8 bg-[#121212]">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#session-summary"
            className="font-[family-name:var(--font-display)] text-2xl sm:text-[26px] font-bold tracking-wider text-zinc-100 hover:text-[#00FF66] transition-colors whitespace-nowrap shrink-0"
          >
            IRONLOG
          </a>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="主導覽"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400"
          >
            <a
              href="#session-summary"
              className="hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              今日統計
            </a>
            <a
              href="#workout-menu"
              className="hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              訓練部位
            </a>
            <button
              type="button"
              onClick={() => setIsHistoryModalOpen(true)}
              className="hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              歷史紀錄
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#00FF66] text-[#071A0E] text-sm font-bold hover:bg-[#1AFF75] active:scale-[0.98] transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>新增自訂動作</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-6 pb-28 sm:pb-24 space-y-6">
        {/* 1. Session Summary */}
        <SessionSummary
          exercises={exercises}
          historyCount={history.length}
          onResetToday={handleResetToday}
          onSaveSession={handleSaveSession}
          onOpenHistory={() => setIsHistoryModalOpen(true)}
        />

        {/* 2. Muscle Group Tab Navigation */}
        <section id="workout-menu" aria-label="訓練部位分頁切換" className="space-y-5">
          <div
            role="tablist"
            aria-label="選擇訓練部位"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            {MUSCLE_GROUP_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const groupExercises = exercises.filter((ex) => ex.category === tab.id);
              const doneSets = groupExercises.reduce(
                (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
                0
              );
              const totalSets = groupExercises.reduce((sum, ex) => sum + ex.sets.length, 0);

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#00FF66]/14 border-[#00FF66]/55 text-[#00FF66]'
                      : 'bg-[#1A1A1D] border-white/8 text-zinc-400 hover:text-zinc-100 hover:border-white/18'
                  }`}
                >
                  <span>{tab.label}</span>
                  {totalSets > 0 && (
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-[#00FF66]/90' : 'text-zinc-500'
                      }`}
                    >
                      {doneSets}/{totalSets}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Section Toolbar + Rest Timer Preset Selector */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-1">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-100">
                {getCategoryLabel(activeTab)}
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-zinc-400 font-mono tabular-nums">
                共 {currentExercises.length} 個動作
                <span className="mx-2 text-zinc-600" aria-hidden="true">·</span>
                已完成 {currentTabCompletedSets} / {currentTabTotalSets} 組
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Rest Duration Preset Selector */}
              <div
                className="flex items-center gap-1 p-1 rounded-xl bg-[#1A1A1D] border border-white/8"
                aria-label="預設組間休息秒數"
              >
                <span className="pl-2 pr-1 text-xs text-zinc-400 flex items-center gap-1 whitespace-nowrap">
                  <Timer className="w-3.5 h-3.5 text-[#00E5FF]" aria-hidden="true" />
                  <span>休息</span>
                </span>
                {REST_PRESETS.map((sec) => {
                  const selected = defaultRestSeconds === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setDefaultRestSeconds(sec)}
                      className={`min-h-[36px] px-2.5 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-[#00E5FF]/18 text-[#00E5FF]'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {sec}s
                    </button>
                  );
                })}
              </div>

              {currentExercises.length > 0 && (
                <button
                  type="button"
                  onClick={handleToggleAllCurrent}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1A1A1D] border border-white/10 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white hover:border-white/20 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  {allCurrentExpanded ? (
                    <>
                      <ChevronsDownUp className="w-4 h-4 text-[#00E5FF]" aria-hidden="true" />
                      <span>全部收合</span>
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown className="w-4 h-4 text-[#00E5FF]" aria-hidden="true" />
                      <span>全部展開</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#1A1A1D] border border-[#00E5FF]/35 text-xs sm:text-sm font-medium text-[#00E5FF] hover:bg-[#00E5FF]/10 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>新增動作</span>
              </button>
            </div>
          </div>

          {/* 3. Exercise Cards Grid */}
          {currentExercises.length === 0 ? (
            <div className="rounded-2xl bg-[#1A1A1D] border border-white/8 p-8 sm:p-12 text-center">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-[#141416] border border-white/10 flex items-center justify-center text-[#00E5FF]">
                <Dumbbell className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-zinc-100">
                目前「{getCategoryLabel(activeTab)}」尚無訓練動作
              </h3>
              <p className="mt-1.5 text-sm text-zinc-400 max-w-md mx-auto">
                建立你的專屬重訓動作，預設提供 4 組記錄卡並自動儲存於本機瀏覽器中。
              </p>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="mt-6 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#00FF66] text-[#071A0E] text-sm font-bold hover:bg-[#1AFF75] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                <span>新增第一個自訂動作</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-start">
              {currentExercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  bestRecord={bestRecords[exercise.id]}
                  isExpanded={Boolean(expandedIds[exercise.id])}
                  onToggleExpand={() => handleToggleExpand(exercise.id)}
                  onUpdateSetValue={handleUpdateSetValue}
                  onToggleSetComplete={handleToggleSetComplete}
                  onSyncFirstSet={handleSyncFirstSet}
                  onUpdateNote={handleUpdateNote}
                  onAddSet={handleAddSet}
                  onRemoveLastSet={handleRemoveLastSet}
                  onDeleteExercise={exercise.isCustom ? handleDeleteExercise : undefined}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Add Custom Exercise Modal */}
      {isAddModalOpen && (
        <AddExerciseModal
          isOpen={isAddModalOpen}
          defaultCategory={activeTab}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddCustomExercise}
        />
      )}

      {/* Workout History & JSON Backup Modal */}
      {isHistoryModalOpen && (
        <HistoryModal
          isOpen={isHistoryModalOpen}
          history={history}
          onClose={() => setIsHistoryModalOpen(false)}
          onDeleteEntry={handleDeleteHistoryEntry}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
        />
      )}

      {/* 4. Floating Rest Timer */}
      <RestFloatingTimer
        visible={timerVisible}
        secondsLeft={secondsLeft}
        totalSeconds={totalSeconds}
        isRunning={timerRunning}
        isFinished={timerFinished}
        soundEnabled={soundEnabled}
        exerciseName={timerExerciseName}
        onAdd30={handleTimerAdd30}
        onTogglePause={handleTimerTogglePause}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onSkip={handleTimerSkip}
      />
    </div>
  );
}
