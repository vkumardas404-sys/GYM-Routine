import React, { useState } from 'react';
import { Check, Info } from 'lucide-react';
import { Language, ShiftPhase, WorkoutDay } from '../types';

interface GymSplitViewProps {
  split: WorkoutDay[];
  phase: ShiftPhase;
  lang: Language;
  completedExercises: Record<string, boolean>;
  onToggleExercise: (key: string) => void;
}

export const GymSplitView: React.FC<GymSplitViewProps> = ({
  split,
  phase,
  lang,
  completedExercises,
  onToggleExercise,
}) => {
  const h = lang === 'hinglish';
  const [selectedDayId, setSelectedDayId] = useState<string>(split[0].id);

  const activeDay = split.find((d) => d.id === selectedDayId) || split[0];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            {h
              ? 'Post-Duty 50-Min Workout Split (Recovery-Safe)'
              : 'Post-Duty 50-Min Workout Split (Recovery-Safe)'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {phase === 'night'
              ? h
                ? 'Night shift ke 2 hafton me Week me 4 din Gym (Day 1, 2, 4, 5) aur 3 din Rest (Day 3, 6, 7) rakhein. Heavy barbell squats ki jagah Leg Press use karein.'
                : 'During Night Shift weeks, train 4 days (Day 1, 2, 4, 5) and take 3 full recovery days (Day 3, 6, 7).'
              : h
              ? '9 ghante duty ke baad 45–50 min sharp gym kaafi hai. Day Shift me 4–5 din train karein, aur har set me 1–2 reps energy bacha kar rakhein.'
              : 'After 9 hours of duty, 45–50 minutes of focused training gives optimal muscle growth without exhausting your nervous system.'}
          </p>
        </div>

        <div className="text-xs font-mono text-slate-600 whitespace-nowrap shrink-0">
          {phase === 'night'
            ? h
              ? 'Night Weeks: 4 Gym · 3 Rest'
              : 'Night Weeks: 4 Gym · 3 Rest'
            : h
            ? 'Day Weeks: 4–5 Gym · 2–3 Rest'
            : 'Day Weeks: 4–5 Gym · 2–3 Rest'}
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {split.map((day, idx) => {
          const isSelected = day.id === activeDay.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => setSelectedDayId(day.id)}
              className={`px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isSelected
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : day.isRestDay
                  ? 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              Day {idx + 1} · {day.isRestDay ? (h ? 'Rest' : 'Rest') : day.focus.split(',')[0]}
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-900">{activeDay.dayLabel}</h3>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{activeDay.focus}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeDay.duration}</span>
              <span aria-hidden="true">·</span>
              <span>{activeDay.rpeTarget}</span>
            </div>
          </div>
          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
            <span className="font-medium text-slate-800">{h ? 'Warmup: ' : 'Warmup: '}</span>
            {activeDay.warmup}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5 w-12">{h ? 'Done' : 'Done'}</th>
                <th className="py-3 px-4">{h ? 'Exercise' : 'Exercise'}</th>
                <th className="py-3 px-4 whitespace-nowrap">{h ? 'Sets × Reps' : 'Sets × Reps'}</th>
                <th className="py-3 px-4 whitespace-nowrap">{h ? 'Rest' : 'Rest'}</th>
                <th className="py-3 px-5">{h ? 'Form & Shift Tip' : 'Form & Shift Tip'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {activeDay.exercises.map((ex, idx) => {
                const exKey = `${activeDay.id}-${idx}`;
                const checked = Boolean(completedExercises[exKey]);
                return (
                  <tr
                    key={exKey}
                    className={`transition-colors ${
                      checked ? 'bg-slate-50/80' : 'hover:bg-slate-50/40'
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <button
                        type="button"
                        onClick={() => onToggleExercise(exKey)}
                        aria-label={`Mark ${ex.name} complete`}
                        className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${
                          checked
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-300 text-transparent hover:border-slate-400'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </td>
                    <td
                      className={`py-3.5 px-4 font-medium ${
                        checked ? 'text-slate-400 line-through' : 'text-slate-900'
                      }`}
                    >
                      {ex.name}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-800 tabular-nums whitespace-nowrap">
                      {ex.setsReps}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {ex.rest}
                    </td>
                    <td className="py-3.5 px-5 text-xs text-slate-600 leading-relaxed">
                      {ex.note}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-200 flex items-start gap-2 text-xs text-slate-700">
          <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{activeDay.recoveryNote}</span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900">
            {h
              ? '28-Day Rotational Gym Map (2 Hafte Day · 2 Hafte Night)'
              : '28-Day Rotational Gym Map (2 Weeks Day · 2 Weeks Night)'}
          </h3>
          <span className="text-xs text-slate-500">
            {h
              ? 'Night weeks me volume 15% kam aur rest 1 din zyada'
              : '1 extra recovery day built into Night Shift weeks'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">
                {h ? 'Weeks 1 & 2 · Day Shift Cycle' : 'Weeks 1 & 2 · Day Shift Cycle'}
              </span>
              <span className="font-mono text-emerald-700">4–5 Gym Days/Wk</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {h
                ? 'Mon (Push) · Tue (Pull) · Wed (Rest/Walk) · Thu (Legs) · Fri (Full Pump) · Sat (Optional Cardio) · Sun (Reset / Wk 2 Swap)'
                : 'Mon (Push) · Tue (Pull) · Wed (Rest/Walk) · Thu (Legs) · Fri (Full Pump) · Sat (Optional Cardio) · Sun (Reset / Wk 2 Swap)'}
            </p>
          </div>

          <div className="border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-900">
                {h ? 'Weeks 3 & 4 · Night Shift Cycle' : 'Weeks 3 & 4 · Night Shift Cycle'}
              </span>
              <span className="font-mono text-indigo-700">4 Gym Days/Wk</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {h
                ? 'Mon (Push) · Tue (Pull) · Wed (Full Sleep Rest) · Thu (Legs - Leg Press) · Fri (Pump + Walk) · Sat (Full Rest) · Sun (Wk 4 Reset)'
                : 'Mon (Push) · Tue (Pull) · Wed (Full Sleep Rest) · Thu (Legs - Leg Press) · Fri (Pump + Walk) · Sat (Full Rest) · Sun (Wk 4 Reset)'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
