import React from 'react';
import { CalendarClock, Dumbbell, Utensils, MoonStar, Sun, Moon, RefreshCw } from 'lucide-react';
import { DietType, Language, NavTab, ShiftPhase } from '../types';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  phase: ShiftPhase;
  setPhase: (phase: ShiftPhase) => void;
  shiftStartMinutes: number;
  setShiftStartMinutes: (mins: number) => void;
  diet: DietType;
  setDiet: (diet: DietType) => void;
  lang: Language;
  setLang: (lang: Language) => void;
}

const DAY_START_OPTIONS = [
  { label: '08:00 AM – 05:00 PM', value: 8 * 60 },
  { label: '09:00 AM – 06:00 PM', value: 9 * 60 },
  { label: '10:00 AM – 07:00 PM', value: 10 * 60 },
];

const NIGHT_START_OPTIONS = [
  { label: '08:00 PM – 05:00 AM', value: 20 * 60 },
  { label: '09:00 PM – 06:00 AM', value: 21 * 60 },
  { label: '10:00 PM – 07:00 AM', value: 22 * 60 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  phase,
  setPhase,
  shiftStartMinutes,
  setShiftStartMinutes,
  diet,
  setDiet,
  lang,
  setLang,
}) => {
  const h = lang === 'hinglish';

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'timeline',
      label: h ? 'Daily Schedule' : 'Daily Schedule',
      icon: <CalendarClock className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'gym',
      label: h ? 'Post-Duty Gym' : 'Post-Duty Gym',
      icon: <Dumbbell className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'diet',
      label: h ? 'Desi Diet (Daal-Roti)' : 'Desi Meal Plan',
      icon: <Utensils className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'recovery',
      label: h ? 'Sleep & Recovery' : 'Sleep & Recovery',
      icon: <MoonStar className="w-4 h-4 shrink-0" />,
    },
  ];

  const handlePhaseChange = (newPhase: ShiftPhase) => {
    setPhase(newPhase);
    if (newPhase === 'day' && shiftStartMinutes >= 15 * 60) {
      setShiftStartMinutes(9 * 60);
    } else if (newPhase === 'night' && shiftStartMinutes < 15 * 60) {
      setShiftStartMinutes(21 * 60);
    }
  };

  return (
    <aside className="w-full lg:w-[272px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between">
      <div className="p-5 space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0">
            ShiftFit Routine
          </span>
          <div className="flex items-center p-0.5 bg-slate-100 rounded-md">
            <button
              type="button"
              onClick={() => setLang('hinglish')}
              className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                lang === 'hinglish'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Hinglish
            </button>
            <button
              type="button"
              onClick={() => setLang('english')}
              className={`px-2 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                lang === 'english'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <nav className="grid grid-cols-2 lg:grid-cols-1 gap-1.5" aria-label="Main sections">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-5 border-t border-slate-200 space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500">
              {h ? 'Shift Phase (2-Week Rotation)' : 'Shift Phase (2-Week Rotation)'}
            </label>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => handlePhaseChange('day')}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  phase === 'day'
                    ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Sun className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{h ? 'Day Shift (Wk 1–2)' : 'Day Shift (Wk 1–2)'}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500">9h</span>
              </button>

              <button
                type="button"
                onClick={() => handlePhaseChange('night')}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  phase === 'night'
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Moon className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span>{h ? 'Night Shift (Wk 3–4)' : 'Night Shift (Wk 3–4)'}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500">9h</span>
              </button>

              <button
                type="button"
                onClick={() => handlePhaseChange('transition')}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                  phase === 'transition'
                    ? 'border-amber-600 bg-amber-50/70 text-amber-900'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>{h ? 'Shift Swap Weekend' : 'Shift Swap Weekend'}</span>
                </span>
                <span className="font-mono text-[11px] text-slate-500">Reset</span>
              </button>
            </div>
          </div>

          {phase !== 'transition' && (
            <div className="space-y-2">
              <label
                htmlFor="shift-time-select"
                className="block text-xs font-medium text-slate-500"
              >
                {h ? 'Aapki 9-Hr Duty Timing' : 'Your 9-Hr Duty Timing'}
              </label>
              <select
                id="shift-time-select"
                value={shiftStartMinutes}
                onChange={(e) => setShiftStartMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600"
              >
                {(phase === 'day' ? DAY_START_OPTIONS : NIGHT_START_OPTIONS).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-500">
              {h ? 'Khane ki Choice (Daal-Roti Base)' : 'Meal Preference (Home Base)'}
            </label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'veg', label: 'Veg' },
                  { id: 'egg', label: 'Egg+Veg' },
                  { id: 'nonveg', label: 'Non-Veg' },
                ] as { id: DietType; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDiet(opt.id)}
                  className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    diet === opt.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
        {h
          ? 'Har timing aapke 9-ghante shift ke hisab se auto-adjust hoti hai taaki neend aur gym clash na karein.'
          : 'All meal, gym, and sleep blocks recalculate around your 9-hour shift to protect recovery.'}
      </div>
    </aside>
  );
};
