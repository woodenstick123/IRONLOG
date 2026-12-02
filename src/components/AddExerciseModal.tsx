import { Plus, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { MUSCLE_GROUP_TABS, MuscleGroupId } from '../types/workout';

interface AddExerciseModalProps {
  isOpen: boolean;
  defaultCategory: MuscleGroupId;
  onClose: () => void;
  onAdd: (payload: {
    name: string;
    englishName?: string;
    category: MuscleGroupId;
    targetSets: number;
    defaultWeight: number;
    defaultReps: number;
  }) => void;
}

export function AddExerciseModal({
  isOpen,
  defaultCategory,
  onClose,
  onAdd,
}: AddExerciseModalProps) {
  const [name, setName] = useState('');
  const [englishName, setEnglishName] = useState('');
  const [category, setCategory] = useState<MuscleGroupId>(defaultCategory);
  const [targetSets, setTargetSets] = useState(4);
  const [defaultWeight, setDefaultWeight] = useState(20);
  const [defaultReps, setDefaultReps] = useState(10);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setErrorMsg('請輸入動作名稱');
      return;
    }

    onAdd({
      name: trimmed,
      englishName: englishName.trim() || undefined,
      category,
      targetSets: Math.max(1, Math.min(10, targetSets)),
      defaultWeight: Math.max(0, defaultWeight),
      defaultReps: Math.max(1, defaultReps),
    });

    setName('');
    setEnglishName('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-exercise-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-[#1A1A1D] border border-white/12 p-5 sm:p-6 shadow-2xl">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/8">
          <h2 id="add-exercise-title" className="text-lg sm:text-xl font-bold text-zinc-100">
            新增自訂重訓動作
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-white/8 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="exercise-name" className="block text-sm font-medium text-zinc-300 mb-1.5">
              動作名稱 <span className="text-[#00FF66]">*</span>
            </label>
            <input
              id="exercise-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="例如：上斜槓鈴臥推、單臂啞鈴划船"
              autoFocus
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#121212] border border-white/12 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#00E5FF]"
            />
            {errorMsg && <p className="mt-1.5 text-xs text-rose-400">{errorMsg}</p>}
          </div>

          <div>
            <label htmlFor="exercise-en-name" className="block text-sm font-medium text-zinc-300 mb-1.5">
              英文名稱或備註（選填）
            </label>
            <input
              id="exercise-en-name"
              type="text"
              value={englishName}
              onChange={(e) => setEnglishName(e.target.value)}
              placeholder="例如：Single-Arm Dumbbell Row"
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#121212] border border-white/12 text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-[#00E5FF]"
            />
          </div>

          <div>
            <label htmlFor="exercise-category" className="block text-sm font-medium text-zinc-300 mb-1.5">
              歸屬訓練部位
            </label>
            <select
              id="exercise-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as MuscleGroupId)}
              className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#121212] border border-white/12 text-zinc-100 focus:outline-none focus:border-[#00E5FF]"
            >
              {MUSCLE_GROUP_TABS.map((tab) => (
                <option key={tab.id} value={tab.id}>
                  {tab.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="exercise-sets" className="block text-xs sm:text-sm font-medium text-zinc-300 mb-1.5">
                預設組數
              </label>
              <input
                id="exercise-sets"
                type="number"
                inputMode="numeric"
                min={1}
                max={10}
                value={targetSets}
                onChange={(e) => setTargetSets(Math.max(1, Math.min(10, Number(e.target.value) || 4)))}
                className="w-full min-h-[46px] px-3 rounded-xl bg-[#121212] border border-white/12 text-center font-mono font-semibold text-zinc-100 tabular-nums focus:outline-none focus:border-[#00E5FF]"
              />
            </div>

            <div>
              <label htmlFor="exercise-weight" className="block text-xs sm:text-sm font-medium text-zinc-300 mb-1.5">
                起始重量 (kg)
              </label>
              <input
                id="exercise-weight"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.5"
                value={defaultWeight}
                onChange={(e) => setDefaultWeight(Math.max(0, Number(e.target.value) || 0))}
                className="w-full min-h-[46px] px-3 rounded-xl bg-[#121212] border border-white/12 text-center font-mono font-semibold text-zinc-100 tabular-nums focus:outline-none focus:border-[#00E5FF]"
              />
            </div>

            <div>
              <label htmlFor="exercise-reps" className="block text-xs sm:text-sm font-medium text-zinc-300 mb-1.5">
                預設次數
              </label>
              <input
                id="exercise-reps"
                type="number"
                inputMode="numeric"
                min={1}
                value={defaultReps}
                onChange={(e) => setDefaultReps(Math.max(1, Number(e.target.value) || 10))}
                className="w-full min-h-[46px] px-3 rounded-xl bg-[#121212] border border-white/12 text-center font-mono font-semibold text-zinc-100 tabular-nums focus:outline-none focus:border-[#00E5FF]"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-5 rounded-xl border border-white/12 bg-[#141416] text-sm font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              取消
            </button>
            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-xl bg-[#00FF66] text-[#071A0E] text-sm font-bold hover:bg-[#1AFF75] transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>加入菜單</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
