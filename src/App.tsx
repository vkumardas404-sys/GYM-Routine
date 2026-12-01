import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { DailyTimelineView } from './components/DailyTimelineView';
import { GymSplitView } from './components/GymSplitView';
import { DesiDietView } from './components/DesiDietView';
import { RecoveryView } from './components/RecoveryView';
import { AlarmPanel } from './components/AlarmPanel';
import {
  AlarmSettings,
  DietType,
  Language,
  NavTab,
  ShiftPhase,
  TimelineBlock,
} from './types';
import {
  buildTimeline,
  getDesiDietPlan,
  getNextUpcomingBlock,
  getRecoveryRules,
  getSummaryMetrics,
  getTransitionPlaybook,
  getWorkoutSplit,
} from './utils/scheduleEngine';
import {
  playAlarmTone,
  sendBrowserNotification,
  speakReminder,
  startLoopingAlarm,
  unlockAudioContext,
} from './utils/alarmSound';

const STORAGE_KEY = 'shiftfit_routine_state_v1';

interface SavedState {
  phase: ShiftPhase;
  shiftStartMinutes: number;
  diet: DietType;
  lang: Language;
  completedTimeline: Record<string, boolean>;
  completedExercises: Record<string, boolean>;
  recoveryChecks: Record<string, boolean>;
  waterGlasses: number;
  alarmSettings: AlarmSettings;
}

const DEFAULT_ALARM_SETTINGS: AlarmSettings = {
  enabled: false,
  tone: 'chime',
  volume: 0.7,
  voiceEnabled: false,
  disabledBlockIds: {},
};

const DEFAULT_STATE: SavedState = {
  phase: 'day',
  shiftStartMinutes: 9 * 60,
  diet: 'veg',
  lang: 'hinglish',
  completedTimeline: {},
  completedExercises: {},
  recoveryChecks: {},
  waterGlasses: 4,
  alarmSettings: DEFAULT_ALARM_SETTINGS,
};

function loadInitialState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('timeline');
  const [state, setState] = useState<SavedState>(() => {
    const loaded = loadInitialState();
    return {
      ...loaded,
      alarmSettings: {
        ...DEFAULT_ALARM_SETTINGS,
        ...(loaded.alarmSettings || {}),
      },
    };
  });
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeAlarm, setActiveAlarm] = useState<TimelineBlock | null>(null);
  const [snoozeTarget, setSnoozeTarget] = useState<{
    block: TimelineBlock;
    triggerAtMs: number;
  } | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const stopAlarmLoopRef = useRef<(() => void) | null>(null);
  const firedMinuteKeysRef = useRef<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return () => {
      if (stopAlarmLoopRef.current) {
        stopAlarmLoopRef.current();
      }
    };
  }, []);

  const h = state.lang === 'hinglish';

  const summary = useMemo(
    () =>
      getSummaryMetrics(
        state.phase,
        state.shiftStartMinutes,
        state.diet,
        state.lang
      ),
    [state.phase, state.shiftStartMinutes, state.diet, state.lang]
  );

  const timelineBlocks = useMemo(
    () =>
      buildTimeline(
        state.phase,
        state.shiftStartMinutes,
        state.diet,
        state.lang
      ),
    [state.phase, state.shiftStartMinutes, state.diet, state.lang]
  );

  const workoutSplit = useMemo(() => getWorkoutSplit(state.lang), [state.lang]);

  const desiMeals = useMemo(
    () =>
      getDesiDietPlan(
        state.phase,
        state.shiftStartMinutes,
        state.diet,
        state.lang
      ),
    [state.phase, state.shiftStartMinutes, state.diet, state.lang]
  );

  const recoveryRules = useMemo(
    () => getRecoveryRules(state.phase, state.lang),
    [state.phase, state.lang]
  );

  const transitionPlaybook = useMemo(
    () => getTransitionPlaybook(state.lang),
    [state.lang]
  );

  const phaseBreadcrumb =
    state.phase === 'day'
      ? 'Day Shift (Wk 1–2)'
      : state.phase === 'night'
      ? 'Night Shift (Wk 3–4)'
      : 'Shift Swap Weekend';

  const tabBreadcrumb =
    activeTab === 'timeline'
      ? 'Daily Schedule'
      : activeTab === 'gym'
      ? 'Post-Duty Gym'
      : activeTab === 'diet'
      ? 'Desi Diet Plan'
      : 'Sleep & Recovery';

  const handleToggleTimeline = (id: string) => {
    setState((prev) => ({
      ...prev,
      completedTimeline: {
        ...prev.completedTimeline,
        [id]: !prev.completedTimeline[id],
      },
    }));
  };

  const handleToggleExercise = (key: string) => {
    setState((prev) => ({
      ...prev,
      completedExercises: {
        ...prev.completedExercises,
        [key]: !prev.completedExercises[key],
      },
    }));
  };

  const handleToggleRecoveryCheck = (id: string) => {
    setState((prev) => ({
      ...prev,
      recoveryChecks: {
        ...prev.recoveryChecks,
        [id]: !prev.recoveryChecks[id],
      },
    }));
  };

  const handleChangeWater = (delta: number) => {
    setState((prev) => ({
      ...prev,
      waterGlasses: Math.max(0, Math.min(20, prev.waterGlasses + delta)),
    }));
  };

  const handleResetProgress = () => {
    setState((prev) => ({
      ...prev,
      completedTimeline: {},
      completedExercises: {},
      recoveryChecks: {},
      waterGlasses: 0,
    }));
  };

  const stopRinging = useCallback(() => {
    if (stopAlarmLoopRef.current) {
      stopAlarmLoopRef.current();
      stopAlarmLoopRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveAlarm(null);
  }, []);

  const triggerAlarmForBlock = useCallback(
    (block: TimelineBlock) => {
      if (stopAlarmLoopRef.current) {
        stopAlarmLoopRef.current();
      }
      unlockAudioContext();
      setActiveAlarm(block);
      stopAlarmLoopRef.current = startLoopingAlarm(
        state.alarmSettings.tone,
        state.alarmSettings.volume
      );
      if (state.alarmSettings.voiceEnabled) {
        speakReminder(`${block.title}. ${block.subtitle}`);
      }
      sendBrowserNotification(`ShiftFit · ${block.timeRange}`, block.title);
    },
    [state.alarmSettings.tone, state.alarmSettings.volume, state.alarmSettings.voiceEnabled]
  );

  const nextReminder = useMemo(
    () =>
      getNextUpcomingBlock(
        timelineBlocks,
        state.alarmSettings.disabledBlockIds,
        now
      ),
    [timelineBlocks, state.alarmSettings.disabledBlockIds, now]
  );

  useEffect(() => {
    if (!state.alarmSettings.enabled) return;

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const dayStamp = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

    for (const block of timelineBlocks) {
      if (typeof block.startMinutes !== 'number') continue;
      if (state.alarmSettings.disabledBlockIds[block.id]) continue;
      if (block.startMinutes === currentMinutes) {
        const key = `${dayStamp}:${block.id}:${currentMinutes}`;
        if (!firedMinuteKeysRef.current[key]) {
          firedMinuteKeysRef.current[key] = true;
          triggerAlarmForBlock(block);
        }
      }
    }

    if (snoozeTarget && now.getTime() >= snoozeTarget.triggerAtMs) {
      const blockToRing = snoozeTarget.block;
      setSnoozeTarget(null);
      triggerAlarmForBlock(blockToRing);
    }
  }, [
    now,
    state.alarmSettings.enabled,
    state.alarmSettings.disabledBlockIds,
    timelineBlocks,
    snoozeTarget,
    triggerAlarmForBlock,
  ]);

  const handleUpdateAlarmSettings = (patch: Partial<AlarmSettings>) => {
    unlockAudioContext();
    if (patch.tone) {
      playAlarmTone(patch.tone, patch.volume ?? state.alarmSettings.volume);
    }
    setState((prev) => ({
      ...prev,
      alarmSettings: {
        ...prev.alarmSettings,
        ...patch,
      },
    }));
  };

  const handleToggleBlockAlarm = (id: string) => {
    unlockAudioContext();
    setState((prev) => ({
      ...prev,
      alarmSettings: {
        ...prev.alarmSettings,
        disabledBlockIds: {
          ...prev.alarmSettings.disabledBlockIds,
          [id]: !prev.alarmSettings.disabledBlockIds[id],
        },
      },
    }));
  };

  const handleTestAlarm = () => {
    const sampleBlock =
      nextReminder?.block ||
      timelineBlocks.find((b) => typeof b.startMinutes === 'number') ||
      timelineBlocks[0];
    if (sampleBlock) {
      triggerAlarmForBlock(sampleBlock);
    }
  };

  const handleSnoozeAlarm = () => {
    if (!activeAlarm) return;
    const snoozedBlock = activeAlarm;
    stopRinging();
    setSnoozeTarget({
      block: snoozedBlock,
      triggerAtMs: Date.now() + 5 * 60 * 1000,
    });
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
    } catch {
      // Ignore permission rejection
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        phase={state.phase}
        setPhase={(phase) => setState((prev) => ({ ...prev, phase }))}
        shiftStartMinutes={state.shiftStartMinutes}
        setShiftStartMinutes={(shiftStartMinutes) =>
          setState((prev) => ({ ...prev, shiftStartMinutes }))
        }
        diet={state.diet}
        setDiet={(diet) => setState((prev) => ({ ...prev, diet }))}
        lang={state.lang}
        setLang={(lang) => setState((prev) => ({ ...prev, lang }))}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 min-w-0">
            <span className="font-medium text-slate-900 truncate">ShiftFit</span>
            <span aria-hidden="true">/</span>
            <span className="truncate">{phaseBreadcrumb}</span>
            <span aria-hidden="true">/</span>
            <span className="text-slate-800 font-medium truncate">{tabBreadcrumb}</span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleResetProgress}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{h ? 'Reset Today' : 'Reset Today'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{h ? 'Print Schedule' : 'Print Schedule'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
              <div className="text-xs text-slate-500">
                {h ? '9-Hr Duty Window' : '9-Hr Duty Window'}
              </div>
              <div className="text-sm sm:text-base font-semibold font-mono tabular-nums text-slate-900">
                {summary.dutyWindow}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
              <div className="text-xs text-slate-500">
                {h ? 'Post-Duty Gym Slot (50m)' : 'Post-Duty Gym Slot (50m)'}
              </div>
              <div className="text-sm sm:text-base font-semibold font-mono tabular-nums text-indigo-700">
                {summary.gymSlot}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
              <div className="text-xs text-slate-500">
                {h ? 'Protected Sleep Block' : 'Protected Sleep Block'}
              </div>
              <div className="text-sm sm:text-base font-semibold font-mono tabular-nums text-emerald-700">
                {summary.sleepWindow}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1">
              <div className="text-xs text-slate-500">
                {h ? 'Daily Nutrition Target' : 'Daily Nutrition Target'}
              </div>
              <div className="text-sm sm:text-base font-semibold font-mono tabular-nums text-slate-900">
                {summary.dailyTargets}
              </div>
            </div>
          </div>

          {activeAlarm && activeTab !== 'timeline' && (
            <div
              role="alert"
              className="bg-slate-900 text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-0.5">
                <div className="text-xs font-mono text-emerald-400">
                  REMINDER ALARM · {activeAlarm.timeRange}
                </div>
                <div className="text-sm font-semibold">{activeAlarm.title}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSnoozeAlarm}
                  className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-medium text-white hover:bg-slate-700 whitespace-nowrap"
                >
                  Snooze 5 min
                </button>
                <button
                  type="button"
                  onClick={stopRinging}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-xs font-medium text-white hover:bg-emerald-500 whitespace-nowrap"
                >
                  Stop Alarm
                </button>
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <DailyTimelineView
              blocks={timelineBlocks}
              phase={state.phase}
              lang={state.lang}
              completedIds={state.completedTimeline}
              onToggleComplete={handleToggleTimeline}
              alarmEnabled={state.alarmSettings.enabled}
              disabledBlockIds={state.alarmSettings.disabledBlockIds}
              onToggleBlockAlarm={handleToggleBlockAlarm}
              alarmPanel={
                <AlarmPanel
                  lang={state.lang}
                  settings={state.alarmSettings}
                  onUpdateSettings={handleUpdateAlarmSettings}
                  now={now}
                  nextReminder={nextReminder}
                  activeAlarm={activeAlarm}
                  onTestAlarm={handleTestAlarm}
                  onStopAlarm={stopRinging}
                  onSnoozeAlarm={handleSnoozeAlarm}
                  notificationPermission={notificationPermission}
                  onRequestNotifications={handleRequestNotifications}
                />
              }
            />
          )}

          {activeTab === 'gym' && (
            <GymSplitView
              split={workoutSplit}
              phase={state.phase}
              lang={state.lang}
              completedExercises={state.completedExercises}
              onToggleExercise={handleToggleExercise}
            />
          )}

          {activeTab === 'diet' && (
            <DesiDietView
              meals={desiMeals}
              diet={state.diet}
              phase={state.phase}
              lang={state.lang}
            />
          )}

          {activeTab === 'recovery' && (
            <RecoveryView
              rules={recoveryRules}
              playbook={transitionPlaybook}
              phase={state.phase}
              lang={state.lang}
              waterGlasses={state.waterGlasses}
              onChangeWater={handleChangeWater}
              recoveryChecks={state.recoveryChecks}
              onToggleRecoveryCheck={handleToggleRecoveryCheck}
            />
          )}
        </main>
      </div>
    </div>
  );
}
