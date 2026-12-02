import { Pause, Play, Plus, SkipForward, Timer, Volume2, VolumeX, X } from 'lucide-react';

interface RestFloatingTimerProps {
  visible: boolean;
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  soundEnabled: boolean;
  exerciseName: string;
  onAdd30: () => void;
  onTogglePause: () => void;
  onToggleSound: () => void;
  onSkip: () => void;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function RestFloatingTimer({
  visible,
  secondsLeft,
  totalSeconds,
  isRunning,
  isFinished,
  soundEnabled,
  exerciseName,
  onAdd30,
  onTogglePause,
  onToggleSound,
  onSkip,
}: RestFloatingTimerProps) {
  if (!visible) return null;

  const progress = totalSeconds > 0 ? Math.max(0, Math.min(100, (secondsLeft / totalSeconds) * 100)) : 0;

  return (
    <>
      {/* Full-viewport screen flash alert when rest timer hits 0 */}
      {isFinished && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 pointer-events-none animate-timer-flash border-4 border-[#00FF66] bg-[radial-gradient(circle_at_bottom,rgba(0,255,102,0.24),rgba(0,229,255,0.08)_45%,transparent_75%)]"
        />
      )}

      {/* Floating Bottom Timer Bar (kept compact <= 15% mobile viewport height) */}
      <aside
        aria-live="polite"
        aria-label="組間休息倒數計時器"
        className="fixed bottom-0 left-0 right-0 sm:bottom-5 sm:left-auto sm:right-6 sm:w-[470px] z-50 px-3 pb-3 sm:p-0"
      >
        <div
          className={`relative overflow-hidden rounded-2xl border backdrop-blur-xl shadow-2xl transition-colors duration-200 ${
            isFinished
              ? 'bg-[#0E2216]/95 border-[#00FF66] shadow-[0_0_32px_rgba(0,255,102,0.35)]'
              : 'bg-[#18181B]/95 border-[#00E5FF]/35 shadow-[0_12px_40px_rgba(0,0,0,0.65)]'
          }`}
        >
          {/* Slim top progress bar */}
          <div className="h-1 w-full bg-white/10">
            <div
              className={`h-full transition-all duration-300 ${
                isFinished ? 'bg-[#00FF66]' : 'bg-[#00E5FF]'
              }`}
              style={{ width: `${isFinished ? 100 : progress}%` }}
            />
          </div>

          <div className="px-3 py-2.5 sm:px-4 sm:py-3.5 flex items-center justify-between gap-2.5">
            {/* Countdown + Exercise Context */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isFinished
                    ? 'bg-[#00FF66] text-[#071A0E]'
                    : 'bg-[#00E5FF]/12 text-[#00E5FF] border border-[#00E5FF]/25'
                }`}
                aria-hidden="true"
              >
                <Timer className="w-5 h-5" />
              </div>

              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums leading-none ${
                      isFinished ? 'text-[#00FF66]' : 'text-zinc-100'
                    }`}
                  >
                    {formatSeconds(secondsLeft)}
                  </span>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap ${
                      isFinished ? 'text-[#00FF66]' : 'text-[#00E5FF]'
                    }`}
                  >
                    {isFinished ? '休息結束' : isRunning ? '組間休息' : '已暫停'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-zinc-400 truncate max-w-[125px] sm:max-w-[165px]">
                  {isFinished ? '準備進行下一組訓練' : exerciseName}
                </p>
              </div>
            </div>

            {/* Quick Controls (+30s, Sound, Pause/Resume, Skip) */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? '關閉計時音效' : '開啟計時音效'}
                title={soundEnabled ? '音效開啟' : '靜音模式'}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-zinc-300 hover:text-white transition-colors flex items-center justify-center cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#00E5FF]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4 text-zinc-500" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onAdd30}
                className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-xs sm:text-sm font-mono font-semibold text-[#00E5FF] transition-colors flex items-center gap-0.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>30秒</span>
              </button>

              {!isFinished && (
                <button
                  type="button"
                  onClick={onTogglePause}
                  aria-label={isRunning ? '暫停計時器' : '繼續計時器'}
                  className="min-w-[44px] min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/10 text-xs sm:text-sm font-medium text-zinc-100 transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  {isRunning ? (
                    <Pause className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 text-[#00FF66]" aria-hidden="true" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={onSkip}
                className={`min-h-[44px] px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  isFinished
                    ? 'bg-[#00FF66] text-[#071A0E] hover:bg-[#1AFF75]'
                    : 'bg-white/8 hover:bg-white/14 border border-white/10 text-zinc-300 hover:text-white'
                }`}
              >
                {isFinished ? (
                  <>
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>關閉</span>
                  </>
                ) : (
                  <>
                    <SkipForward className="w-4 h-4" aria-hidden="true" />
                    <span>跳過</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
