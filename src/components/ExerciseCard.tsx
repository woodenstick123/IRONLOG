import { Check, ChevronDown, Copy, Minus, Plus, StickyNote, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Exercise, PersonalRecord } from '../types/workout';

interface ExerciseCardProps {
  exercise: Exercise;
  bestRecord?: PersonalRecord;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdateSetValue: (exerciseId: string, setId: string, field: 'weight' | 'reps', value: number) => void;
  onToggleSetComplete: (exerciseId: string, setId: string) => void;
  onSyncFirstSet: (exerciseId: string) => void;
  onUpdateNote: (exerciseId: string, note: string) => void;
  onAddSet: (exerciseId: string) => void;
  onRemoveLastSet: (exerciseId: string) => void;
  onDeleteExercise?: (exerciseId: string) => void;
}

export function ExerciseCard({
  exercise,
  bestRecord,
  isExpanded,
  onToggleExpand,
  onUpdateSetValue,
  onToggleSetComplete,
  onSyncFirstSet,
  onUpdateNote,
  onAddSet,
  onRemoveLastSet,
  onDeleteExercise,
}: ExerciseCardProps) {
  const [recentCompletedSetId, setRecentCompletedSetId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [syncDone, setSyncDone] = useState(false);

  const completedCount = exercise.sets.filter((s) => s.completed).length;
  const totalCount = exercise.sets.length;
  const isAllDone = totalCount > 0 && completedCount === totalCount;
  const exerciseVolume = exercise.sets.reduce(
    (sum, s) => (s.completed ? sum + Math.max(0, s.weight) * Math.max(0, s.reps) : sum),
    0
  );
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleCheckClick = (setId: string, currentlyCompleted: boolean) => {
    if (!currentlyCompleted) {
      setRecentCompletedSetId(setId);
      window.setTimeout(() => {
        setRecentCompletedSetId((prev) => (prev === setId ? null : prev));
      }, 600);
    }
    onToggleSetComplete(exercise.id, setId);
  };

  const handleNumericChange = (setId: string, field: 'weight' | 'reps', rawValue: string) => {
    if (rawValue === '') {
      onUpdateSetValue(exercise.id, setId, field, 0);
      return;
    }
    const parsed = Number(rawValue);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      onUpdateSetValue(exercise.id, setId, field, parsed);
    }
  };

  const handleSyncClick = () => {
    onSyncFirstSet(exercise.id);
    setSyncDone(true);
    window.setTimeout(() => setSyncDone(false), 1400);
  };

  return (
    <article
      className={`rounded-2xl bg-[#1A1A1D] border transition-colors duration-200 ${
        isAllDone ? 'border-[#00FF66]/35' : 'border-white/8 hover:border-white/14'
      }`}
    >
      {/* Card Header (Always Visible — Collapsed & Expanded) */}
      <div className="flex items-stretch">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="flex-1 min-h-[72px] p-4 sm:p-5 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#00E5FF] focus-visible:outline-offset-[-2px] rounded-2xl"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h3 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-100 truncate">
                {exercise.name}
              </h3>
              {exercise.englishName && (
                <span className="text-xs sm:text-sm text-zinc-500 truncate">
                  {exercise.englishName}
                </span>
              )}
            </div>

            {/* Clean unboxed metadata row */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-zinc-400 font-mono tabular-nums">
              <span>目標 {exercise.targetSets} 組</span>
              <span className="text-zinc-600" aria-hidden="true">·</span>
              <span className={isAllDone ? 'text-[#00FF66] font-semibold' : 'text-zinc-300'}>
                已完成 {completedCount}/{totalCount} 組
              </span>
              {exerciseVolume > 0 && (
                <>
                  <span className="text-zinc-600" aria-hidden="true">·</span>
                  <span className="text-[#00E5FF]">
                    {exerciseVolume.toLocaleString('en-US', { maximumFractionDigits: 1 })} kg
                  </span>
                </>
              )}
              {bestRecord && bestRecord.weight > 0 && (
                <>
                  <span className="text-zinc-600" aria-hidden="true">·</span>
                  <span className="text-zinc-400">
                    最佳 {bestRecord.weight}kg×{bestRecord.reps}
                  </span>
                </>
              )}
            </div>

            {/* Subtle inline progress indicator */}
            <div className="mt-3 h-1 w-full max-w-xs rounded-full bg-white/8 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isAllDone ? 'bg-[#00FF66]' : 'bg-[#00E5FF]'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
              isExpanded
                ? 'bg-[#00E5FF]/10 border-[#00E5FF]/35 text-[#00E5FF]'
                : 'bg-[#141416] border-white/10 text-zinc-400'
            }`}
            aria-hidden="true"
          >
            <ChevronDown
              className={`w-5 h-5 transition-transform duration-200 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {exercise.isCustom && onDeleteExercise && (
          <div className="pr-3 sm:pr-4 flex items-center shrink-0">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                aria-label={`刪除自訂動作 ${exercise.name}`}
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onDeleteExercise(exercise.id)}
                  className="min-h-[44px] px-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-xs font-semibold text-rose-300 hover:bg-rose-500/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  刪除
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[44px] px-2.5 rounded-xl bg-[#141416] border border-white/10 text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  取消
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Expanded Set Tracker Table */}
      {isExpanded && (
        <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-2 border-t border-white/8">
          <div className="grid grid-cols-[44px_1fr_1fr_56px] sm:grid-cols-[56px_1fr_1fr_64px] items-center gap-2 sm:gap-3 px-2 py-2 text-xs font-medium text-zinc-400">
            <span className="text-center">組次</span>
            <span className="text-center">重量 (kg)</span>
            <span className="text-center">次數 (Reps)</span>
            <span className="text-center">完成</span>
          </div>

          <div className="space-y-2">
            {exercise.sets.map((set, index) => {
              const isCompleted = set.completed;
              const isGlowing = recentCompletedSetId === set.id;

              return (
                <div
                  key={set.id}
                  className={`grid grid-cols-[44px_1fr_1fr_56px] sm:grid-cols-[56px_1fr_1fr_64px] items-center gap-2 sm:gap-3 p-1.5 sm:p-2 rounded-xl border transition-colors duration-200 ${
                    isGlowing ? 'animate-set-glow' : ''
                  } ${
                    isCompleted
                      ? 'bg-white/[0.02] border-[#00FF66]/20 text-zinc-500'
                      : 'bg-[#141416] border-white/8 text-zinc-100'
                  }`}
                >
                  {/* Set Number */}
                  <div
                    className={`font-mono text-sm sm:text-base font-semibold text-center tabular-nums select-none ${
                      isCompleted ? 'line-through text-zinc-500' : 'text-zinc-300'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </div>

                  {/* Weight Input */}
                  <div>
                    <label htmlFor={`weight-${set.id}`} className="sr-only">
                      {exercise.name} 第 {index + 1} 組重量 (kg)
                    </label>
                    <input
                      id={`weight-${set.id}`}
                      type="number"
                      inputMode="decimal"
                      step="0.5"
                      min="0"
                      value={set.weight === 0 ? '' : set.weight}
                      placeholder="0"
                      onChange={(e) => handleNumericChange(set.id, 'weight', e.target.value)}
                      className={`w-full min-h-[44px] px-2 rounded-lg border text-center font-mono text-base font-semibold tabular-nums focus:outline-none transition-colors ${
                        isCompleted
                          ? 'bg-transparent border-white/6 text-zinc-500 line-through focus:border-[#00FF66]/50'
                          : 'bg-[#1A1A1D] border-white/12 text-zinc-100 focus:border-[#00E5FF] focus:bg-[#1E1E24]'
                      }`}
                    />
                  </div>

                  {/* Reps Input */}
                  <div>
                    <label htmlFor={`reps-${set.id}`} className="sr-only">
                      {exercise.name} 第 {index + 1} 組次數
                    </label>
                    <input
                      id={`reps-${set.id}`}
                      type="number"
                      inputMode="numeric"
                      step="1"
                      min="0"
                      value={set.reps === 0 ? '' : set.reps}
                      placeholder="0"
                      onChange={(e) => handleNumericChange(set.id, 'reps', e.target.value)}
                      className={`w-full min-h-[44px] px-2 rounded-lg border text-center font-mono text-base font-semibold tabular-nums focus:outline-none transition-colors ${
                        isCompleted
                          ? 'bg-transparent border-white/6 text-zinc-500 line-through focus:border-[#00FF66]/50'
                          : 'bg-[#1A1A1D] border-white/12 text-zinc-100 focus:border-[#00E5FF] focus:bg-[#1E1E24]'
                      }`}
                    />
                  </div>

                  {/* Completion Checkbox Button (>= 44px touch target) */}
                  <div className="flex justify-center">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isCompleted}
                      aria-label={`標記 ${exercise.name} 第 ${index + 1} 組為${isCompleted ? '未完成' : '已完成'}`}
                      onClick={() => handleCheckClick(set.id, isCompleted)}
                      className={`w-12 sm:w-14 min-h-[44px] rounded-xl flex items-center justify-center border transition-all duration-150 active:scale-95 cursor-pointer ${
                        isCompleted
                          ? 'bg-[#00FF66] border-[#00FF66] text-[#071A0E] shadow-[0_0_14px_rgba(0,255,102,0.35)]'
                          : 'bg-[#1A1A1D] border-white/20 text-zinc-500 hover:border-[#00FF66]/60 hover:text-[#00FF66]'
                      }`}
                    >
                      <Check
                        className={`w-5 h-5 ${isCompleted ? 'stroke-[3]' : 'stroke-[2]'}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Exercise Note / Seat Pin Input */}
          <div className="mt-3 pt-3 border-t border-white/6">
            <label htmlFor={`note-${exercise.id}`} className="sr-only">
              {exercise.name} 動作筆記
            </label>
            <div className="flex items-center gap-2 rounded-xl bg-[#141416] border border-white/8 px-3 focus-within:border-[#00E5FF]/50 transition-colors">
              <StickyNote className="w-4 h-4 text-zinc-500 shrink-0" aria-hidden="true" />
              <input
                id={`note-${exercise.id}`}
                type="text"
                value={exercise.note ?? ''}
                onChange={(e) => onUpdateNote(exercise.id, e.target.value)}
                placeholder="器材筆記（如：椅背第 4 格、寬握距...）"
                className="w-full min-h-[42px] bg-transparent text-xs sm:text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Add / Sync / Remove Set Controls */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onAddSet(exercise.id)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#141416] border border-white/10 text-xs sm:text-sm font-medium text-[#00E5FF] hover:border-[#00E5FF]/40 hover:bg-[#00E5FF]/8 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>新增一組</span>
              </button>

              {exercise.sets.length > 1 && (
                <button
                  type="button"
                  onClick={handleSyncClick}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    syncDone
                      ? 'bg-[#00FF66]/14 border-[#00FF66]/50 text-[#00FF66]'
                      : 'bg-[#141416] border-white/10 text-zinc-300 hover:text-white hover:border-white/20'
                  }`}
                >
                  {syncDone ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>已套用至未完成組</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>同步首組數值</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {exercise.sets.length > 1 && (
              <button
                type="button"
                onClick={() => onRemoveLastSet(exercise.id)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#141416] border border-white/10 text-xs sm:text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:border-white/20 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
                <span>移除末組</span>
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
