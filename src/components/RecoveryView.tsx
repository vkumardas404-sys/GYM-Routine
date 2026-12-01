import React from 'react';
import { Check, Droplets, Plus, Minus } from 'lucide-react';
import { Language, RecoveryRule, ShiftPhase, TransitionStep } from '../types';

interface RecoveryViewProps {
  rules: RecoveryRule[];
  playbook: TransitionStep[];
  phase: ShiftPhase;
  lang: Language;
  waterGlasses: number;
  onChangeWater: (delta: number) => void;
  recoveryChecks: Record<string, boolean>;
  onToggleRecoveryCheck: (id: string) => void;
}

export const RecoveryView: React.FC<RecoveryViewProps> = ({
  rules,
  playbook,
  phase,
  lang,
  waterGlasses,
  onChangeWater,
  recoveryChecks,
  onToggleRecoveryCheck,
}) => {
  const h = lang === 'hinglish';
  const targetGlasses = 14; // 14 x 250ml = 3.5L
  const litersDone = (waterGlasses * 0.25).toFixed(2);
  const progressPct = Math.min(100, Math.round((waterGlasses / targetGlasses) * 100));

  const dailyHabits = [
    {
      id: 'hab-sleep',
      label: h
        ? '7.5 ghante ek saath neend poori ki (tukdon me nahi)'
        : 'Completed 7.5 hours uninterrupted sleep',
    },
    {
      id: 'hab-caffeine',
      label: h
        ? 'Sone se 6 ghante pehle chai/coffee band rakhi'
        : 'Stopped tea/coffee at least 6 hours before sleep',
    },
    {
      id: 'hab-salad',
      label: h
        ? '2 main meals se pehle 1 katori kachha salad khaya'
        : 'Ate 1 bowl raw salad before 2 main meals',
    },
    {
      id: 'hab-sun',
      label: h
        ? '10–15 min dhoop / fresh air me walk kiya'
        : 'Got 10–15 mins natural daylight / fresh air',
    },
    {
      id: 'hab-screen',
      label: h
        ? 'Sone se 30 min pehle phone screen band rakhi'
        : 'Switched off phone screen 30 mins before sleep',
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            {h
              ? 'Body Recovery, Skin Glow & 2-Week Shift Transition Guide'
              : 'Body Recovery, Healthy Appearance & Rotational Shift Playbook'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {h
              ? 'Rotational shift me fitness tabhi dikhti hai jab recovery aur neend sahi ho. Neeche apna daily paani aur recovery habits track karein.'
              : 'Rotational shift workers build strength and look fresh only when sleep, hydration, and changeover days are managed intentionally.'}
          </p>
        </div>

        <div className="text-xs font-mono text-slate-600 whitespace-nowrap shrink-0">
          {phase === 'night'
            ? h
              ? 'Priority: Daytime Sleep Quality'
              : 'Priority: Daytime Sleep Quality'
            : h
            ? 'Priority: Sleep + Hydration'
            : 'Priority: Sleep + Hydration'}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-600" />
                <span>{h ? 'Daily Paani Tracker (Target: 3.50 L)' : 'Daily Hydration Tracker (Target: 3.50 L)'}</span>
              </h3>
              <p className="text-xs text-slate-500">
                {h
                  ? '1 Glass = 250 ml · Face glow aur muscle recovery ke liye zaroori'
                  : '1 Glass = 250 ml · Prevents shift fatigue and facial puffiness'}
              </p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="text-lg font-semibold text-slate-900">{litersDone} L</div>
              <div className="text-[11px] text-slate-500">
                {waterGlasses}/{targetGlasses} glasses
              </div>
            </div>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 transition-transform duration-200 origin-left"
              style={{ transform: `scaleX(${progressPct / 100})` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => onChangeWater(-1)}
              disabled={waterGlasses === 0}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Minus className="w-3.5 h-3.5" />
              <span>-250 ml</span>
            </button>

            <span className="text-xs font-mono tabular-nums text-slate-600">
              {progressPct}% {h ? 'poora hua' : 'complete'}
            </span>

            <button
              type="button"
              onClick={() => onChangeWater(1)}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+1 Glass (250 ml)</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            {h ? 'Aaj ki Recovery & Healthy Look Checklist' : 'Daily Recovery & Freshness Checklist'}
          </h3>
          <div className="divide-y divide-slate-200">
            {dailyHabits.map((hab) => {
              const checked = Boolean(recoveryChecks[hab.id]);
              return (
                <button
                  key={hab.id}
                  type="button"
                  onClick={() => onToggleRecoveryCheck(hab.id)}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/60 transition-colors"
                >
                  <span
                    className={`text-xs sm:text-sm ${
                      checked ? 'text-slate-400 line-through' : 'text-slate-700'
                    }`}
                  >
                    {hab.label}
                  </span>
                  <span
                    className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-300 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
        {rules.map((rule) => (
          <div key={rule.id} className="p-5 flex flex-col md:flex-row md:items-start gap-3 md:gap-6">
            <div className="md:w-44 shrink-0 text-xs font-mono text-emerald-700 font-medium pt-0.5">
              {rule.timing}
            </div>
            <div className="space-y-1 flex-1">
              <h3 className="text-sm font-semibold text-slate-900">{rule.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{rule.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900">
          {h
            ? '4-Week Rotational Cycle Playbook (Day ↔ Night Switch)'
            : '4-Week Rotational Cycle Playbook (Day ↔ Night Switch)'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {playbook.map((step) => (
            <div
              key={step.phase}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5"
            >
              <div className="text-xs font-mono text-slate-500">{step.phase}</div>
              <h4 className="text-sm font-semibold text-slate-900">{step.title}</h4>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {step.plan.map((line, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-slate-400 select-none">—</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
