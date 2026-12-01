import React from 'react';
import { Bell, BellOff, Check, Info } from 'lucide-react';
import { Language, ShiftPhase, TimelineBlock, TimelineCategory } from '../types';

interface DailyTimelineViewProps {
  blocks: TimelineBlock[];
  phase: ShiftPhase;
  lang: Language;
  completedIds: Record<string, boolean>;
  onToggleComplete: (id: string) => void;
  alarmEnabled: boolean;
  disabledBlockIds: Record<string, boolean>;
  onToggleBlockAlarm: (id: string) => void;
  alarmPanel?: React.ReactNode;
}

const CATEGORY_LABEL: Record<TimelineCategory, { en: string; hi: string; color: string }> = {
  wake: { en: 'Hydration & Light', hi: 'Paani & Roshni', color: 'text-amber-700' },
  meal: { en: 'Home Nutrition', hi: 'Ghar ka Khana', color: 'text-emerald-700' },
  duty: { en: '9-Hr Work Block', hi: '9-Hr Duty', color: 'text-slate-700' },
  gym: { en: 'Post-Duty Training', hi: 'Post-Duty Gym', color: 'text-indigo-700' },
  recovery: { en: 'Recovery Reset', hi: 'Recovery', color: 'text-teal-700' },
  sleep: { en: 'Sleep Protection', hi: 'Deep Sleep', color: 'text-slate-900' },
};

export const DailyTimelineView: React.FC<DailyTimelineViewProps> = ({
  blocks,
  phase,
  lang,
  completedIds,
  onToggleComplete,
  alarmEnabled,
  disabledBlockIds,
  onToggleBlockAlarm,
  alarmPanel,
}) => {
  const h = lang === 'hinglish';
  const completedCount = blocks.filter((b) => completedIds[b.id]).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            {phase === 'day'
              ? h
                ? 'Day Shift Routine (Week 1 & 2)'
                : 'Day Shift 24-Hour Schedule (Weeks 1–2)'
              : phase === 'night'
              ? h
                ? 'Night Shift Routine (Week 3 & 4)'
                : 'Night Shift 24-Hour Schedule (Weeks 3–4)'
              : h
              ? 'Shift Changeover Playbook (Weekend Swap)'
              : 'Rotational Shift Changeover Protocol'}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {phase === 'transition'
              ? h
                ? '2 hafte Day aur 2 hafte Night ke beech body clock ko bina thakaan shift karne ka step-by-step tareeka.'
                : 'Follow these exact anchor steps on transition weekends so your circadian rhythm and digestion reset smoothly.'
              : h
              ? 'Har step par click karke aaj ka check-in mark karein. Alarm On rakhne par har block ke start time par reminder tone bajegi.'
              : 'Check off blocks as you complete them. Enable Alarms to get automatic tone and voice reminders when each block begins.'}
          </p>
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
          {completedCount}/{blocks.length} {h ? 'completed today' : 'completed'}
        </div>
      </div>

      {alarmPanel}

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
        {blocks.map((block) => {
          const isDone = Boolean(completedIds[block.id]);
          const catMeta = CATEGORY_LABEL[block.category];
          const hasAlarmTime = typeof block.startMinutes === 'number';
          const blockAlarmOn = alarmEnabled && hasAlarmTime && !disabledBlockIds[block.id];

          return (
            <div
              key={block.id}
              className={`p-5 transition-colors ${
                isDone ? 'bg-slate-50/80' : 'bg-white hover:bg-slate-50/40'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
                <div className="md:w-52 shrink-0 flex md:flex-col justify-between md:justify-start gap-1">
                  <span className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                    {block.timeRange}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className={`font-medium ${catMeta.color}`}>
                      {h ? catMeta.hi : catMeta.en}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{block.durationLabel}</span>
                  </div>
                </div>

                <div className="flex-1 space-y-2.5 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <h3
                        className={`text-base font-semibold ${
                          isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {block.title}
                      </h3>
                      <p className="text-sm text-slate-600">{block.subtitle}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {hasAlarmTime && (
                        <button
                          type="button"
                          onClick={() => onToggleBlockAlarm(block.id)}
                          aria-label={`Toggle alarm for ${block.title}`}
                          title={
                            blockAlarmOn
                              ? h
                                ? 'Is step ka alarm band karein'
                                : 'Mute alarm for this step'
                              : h
                              ? 'Is step ka alarm chalu karein'
                              : 'Enable alarm for this step'
                          }
                          className={`h-8 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 ${
                            blockAlarmOn
                              ? 'bg-slate-100 border-slate-300 text-slate-900'
                              : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600'
                          }`}
                        >
                          {blockAlarmOn ? (
                            <Bell className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <BellOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onToggleComplete(block.id)}
                        aria-label={`Mark ${block.title} as ${isDone ? 'incomplete' : 'complete'}`}
                        className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                          isDone
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isDone ? 'Done' : h ? 'Mark Done' : 'Complete'}</span>
                      </button>
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed pt-1">
                    {block.details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="text-slate-400 select-none mt-0.5">—</span>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>

                  {block.tip && (
                    <div className="flex items-start gap-2 pt-2 text-xs text-amber-800 bg-amber-50/70 border border-amber-200/80 rounded-lg px-3 py-2">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                      <span>{block.tip}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
