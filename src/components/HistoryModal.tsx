import { Calendar, Download, Trash2, Upload, X } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import { getCategoryLabel } from '../data/defaultExercises';
import { StoredWorkoutState, WorkoutHistoryEntry } from '../types/workout';

interface HistoryModalProps {
  isOpen: boolean;
  history: WorkoutHistoryEntry[];
  onClose: () => void;
  onDeleteEntry: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (data: Partial<StoredWorkoutState>) => boolean;
}

export function HistoryModal({
  isOpen,
  history,
  onClose,
  onDeleteEntry,
  onExportBackup,
  onImportBackup,
}: HistoryModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<StoredWorkoutState>;
      const ok = onImportBackup(parsed);
      if (ok) {
        setImportStatus({ type: 'success', text: '備份資料已成功匯入並還原' });
      } else {
        setImportStatus({ type: 'error', text: '檔案格式不符，請確認為 IRONLOG 匯出檔' });
      }
    } catch {
      setImportStatus({ type: 'error', text: '無法讀取檔案，請確認 JSON 格式正確' });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatEntryDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('zh-TW', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
    >
      <div className="w-full sm:max-w-2xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#1A1A1D] border border-white/12 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/8 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 id="history-modal-title" className="text-lg sm:text-xl font-bold text-zinc-100">
              歷史訓練紀錄與資料備份
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-zinc-400">
              累計已存檔 {history.length} 次訓練
              <span className="mx-2 text-zinc-600" aria-hidden="true">·</span>
              資料儲存於本機瀏覽器
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-white/8 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Backup Controls */}
        <div className="px-5 py-3.5 sm:px-6 bg-[#141416] border-b border-white/8 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportBackup}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1A1A1D] border border-white/12 text-xs sm:text-sm font-medium text-[#00E5FF] hover:border-[#00E5FF]/45 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>匯出 JSON 備份</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1A1A1D] border border-white/12 text-xs sm:text-sm font-medium text-zinc-200 hover:border-white/25 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>匯入還原</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {importStatus && (
            <span
              className={`text-xs font-medium ${
                importStatus.type === 'success' ? 'text-[#00FF66]' : 'text-rose-400'
              }`}
            >
              {importStatus.text}
            </span>
          )}
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3">
          {history.length === 0 ? (
            <div className="rounded-xl bg-[#141416] border border-white/8 p-8 text-center">
              <div className="mx-auto w-11 h-11 rounded-xl bg-[#1A1A1D] border border-white/10 flex items-center justify-center text-zinc-400">
                <Calendar className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-zinc-200">
                尚無已儲存的歷史訓練紀錄
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-zinc-400">
                完成組數打卡後，點擊首頁頂部的「儲存今日訓練」即可保存當次總訓練容量與部位明細。
              </p>
            </div>
          ) : (
            history.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl bg-[#141416] border border-white/8 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-zinc-400">{formatEntryDate(entry.date)}</div>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono tabular-nums">
                      <span className="text-lg font-bold text-[#00E5FF]">
                        {entry.totalVolume.toLocaleString('en-US', { maximumFractionDigits: 1 })} kg
                      </span>
                      <span className="text-zinc-600" aria-hidden="true">·</span>
                      <span className="text-sm font-semibold text-[#00FF66]">
                        {entry.completedSets} 組完成
                      </span>
                    </div>
                    {entry.categories.length > 0 && (
                      <div className="mt-1 text-xs text-zinc-400">
                        {entry.categories.map((c) => getCategoryLabel(c)).join(' · ')}
                      </div>
                    )}
                  </div>

                  {confirmDeleteId === entry.id ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteEntry(entry.id);
                          setConfirmDeleteId(null);
                        }}
                        className="min-h-[40px] px-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-xs font-semibold text-rose-300 cursor-pointer"
                      >
                        刪除
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[40px] px-2.5 rounded-lg bg-[#1A1A1D] border border-white/10 text-xs text-zinc-400 cursor-pointer"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(entry.id)}
                      aria-label="刪除此筆紀錄"
                      className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {entry.exercises.length > 0 && (
                  <div className="pt-2.5 border-t border-white/6 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-zinc-300 font-mono tabular-nums">
                    {entry.exercises.map((ex, idx) => (
                      <div key={`${entry.id}-${idx}`} className="flex items-center justify-between gap-2">
                        <span className="font-sans text-zinc-300 truncate">{ex.name}</span>
                        <span className="text-zinc-400 shrink-0">
                          {ex.completedSets}組 · 最高 {ex.maxWeight}kg
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
