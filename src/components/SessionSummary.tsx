import { BookmarkCheck, Check, History, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Exercise, MUSCLE_GROUP_TABS, MuscleGroupId } from '../types/workout';

interface SessionSummaryProps {
  exercises: Exercise[];
  historyCount: number;
  onResetToday: () => void;
  onSaveSession: () => void;
  onOpenHistory: () => void;
}

export function SessionSummary({
  exercises,
  historyCount,
  onResetToday,
  onSaveSession,
  onOpenHistory,
}: SessionSummaryProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  let totalVolume = 0;
  let completedSets = 0;
  let totalSets = 0;
  const volumeByCategory: Partial<Record<MuscleGroupId, { volume: number; sets: number }>> = {};

  for (const exercise of exercises) {
    for (const set of exercise.sets) {
      totalSets += 1;
      if (set.completed) {
        const setVol = Math.max(0, set.weight) * Math.max(0, set.reps);
        completedSets += 1;
        totalVolume += setVol;
        const current = volumeByCategory[exercise.category] ?? { volume: 0, sets: 0 };
        volumeByCategory[exercise.category] = {
          volume: current.volume + setVol,
          sets: current.sets + 1,
        };
      }
    }
  }

  const completionRatio = totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  const activeCategoryBreakdown = MUSCLE_GROUP_TABS.filter((t) => volumeByCategory[t.id]).map((t) => ({
    id: t.id,
    name: t.shortLabel,
    volume: volumeByCategory[t.id]!.volume,
    sets: volumeByCategory[t.id]!.sets,
  }));

  const formattedDate = new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date());

  const handleSaveClick = () => {
    if (completedSets === 0) return;
    onSaveSession();
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2600);
  };

  return (
    <section
      id="session-summary"
      aria-label="當次訓練數據統計"
      className="rounded-2xl bg-[#1A1A1D] border border-white/8 p-5 sm:p-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-white/8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-100">
            今日訓練概覽
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-zinc-400">
            {formattedDate}
            <span className="mx-2 text-zinc-600" aria-hidden="true">·</span>
            資料自動儲存於本機瀏覽器
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenHistory}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-white/10 bg-[#141416] text-xs sm:text-sm font-medium text-zinc-200 hover:border-white/20 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <History className="w-4 h-4 text-[#00E5FF]" aria-hidden="true" />
            <span>歷史紀錄</span>
            {historyCount > 0 && (
              <span className="font-mono text-xs text-zinc-400 tabular-nums">({historyCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={handleSaveClick}
            disabled={completedSets === 0}
            className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:pointer-events-none ${
              savedFeedback
                ? 'bg-[#00FF66]/18 border-[#00FF66] text-[#00FF66]'
                : 'bg-[#141416] border-[#00FF66]/40 text-[#00FF66] hover:bg-[#00FF66]/10'
            }`}
          >
            {savedFeedback ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>已儲存今日紀錄</span>
              </>
            ) : (
              <>
                <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                <span>儲存今日訓練</span>
              </>
            )}
          </button>

          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              disabled={completedSets === 0}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-white/10 bg-[#141416] text-xs sm:text-sm font-medium text-zinc-300 hover:text-zinc-100 hover:border-white/20 disabled:opacity-40 disabled:pointer-events-none transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>重置今日打卡</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetToday();
                  setConfirmingReset(false);
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#00FF66] text-[#081C0E] text-xs sm:text-sm font-semibold hover:bg-[#1AFF75] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                確定重置打卡
              </button>
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-white/12 bg-[#141416] text-xs sm:text-sm font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                取消
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-5">
        {/* Metric 1: Total Volume */}
        <div className="rounded-xl bg-[#141416] border border-white/6 p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-zinc-400">
              今日總訓練容量 (Total Volume)
            </span>
            <span className="text-xs text-zinc-500 font-mono whitespace-nowrap">
              重量 × 次數
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#00E5FF] tabular-nums">
              {totalVolume.toLocaleString('en-US', { maximumFractionDigits: 1 })}
            </span>
            <span className="text-sm sm:text-base font-semibold text-zinc-400">kg</span>
          </div>
          {activeCategoryBreakdown.length > 0 && (
            <p className="mt-2.5 text-xs text-zinc-400 font-mono tabular-nums truncate">
              {activeCategoryBreakdown
                .map((item) => `${item.name} ${item.volume.toLocaleString('en-US', { maximumFractionDigits: 0 })} kg`)
                .join(' · ')}
            </p>
          )}
        </div>

        {/* Metric 2: Completed Sets */}
        <div className="rounded-xl bg-[#141416] border border-white/6 p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-zinc-400">
              總完成組數 (Completed Sets)
            </span>
            <span className="text-xs font-mono text-zinc-400 tabular-nums whitespace-nowrap">
              達成率 {completionRatio}%
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-3xl sm:text-4xl font-bold tracking-tight text-[#00FF66] tabular-nums">
              {completedSets}
            </span>
            <span className="font-mono text-base sm:text-lg font-medium text-zinc-500 tabular-nums">
              / {totalSets} 組
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] to-[#00FF66] transition-all duration-300"
              style={{ width: `${Math.min(100, completionRatio)}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
