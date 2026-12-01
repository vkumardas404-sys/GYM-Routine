import React from 'react';
import { Bell, BellOff, Volume2, Play, Square, Clock } from 'lucide-react';
import { AlarmSettings, AlarmTone, Language, TimelineBlock } from '../types';
import { formatCountdown } from '../utils/scheduleEngine';

interface AlarmPanelProps {
  lang: Language;
  settings: AlarmSettings;
  onUpdateSettings: (patch: Partial<AlarmSettings>) => void;
  now: Date;
  nextReminder: { block: TimelineBlock; secondsUntil: number } | null;
  activeAlarm: TimelineBlock | null;
  onTestAlarm: () => void;
  onStopAlarm: () => void;
  onSnoozeAlarm: () => void;
  notificationPermission: NotificationPermission | 'unsupported';
  onRequestNotifications: () => void;
}

export const AlarmPanel: React.FC<AlarmPanelProps> = ({
  lang,
  settings,
  onUpdateSettings,
  now,
  nextReminder,
  activeAlarm,
  onTestAlarm,
  onStopAlarm,
  onSnoozeAlarm,
  notificationPermission,
  onRequestNotifications,
}) => {
  const h = lang === 'hinglish';

  const formattedNow = now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const tones: { id: AlarmTone; label: string }[] = [
    { id: 'chime', label: 'Chime' },
    { id: 'bell', label: 'Classic Bell' },
    { id: 'pulse', label: 'Urgent Pulse' },
  ];

  return (
    <div className="space-y-4">
      {activeAlarm && (
        <div
          role="alert"
          className="bg-slate-900 text-white rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="text-xs font-mono text-emerald-400">
              {h ? 'REMINDER ALARM ACTIVE' : 'REMINDER ALARM ACTIVE'} · {activeAlarm.timeRange}
            </div>
            <div className="text-base font-semibold">{activeAlarm.title}</div>
            <div className="text-xs text-slate-300">{activeAlarm.subtitle}</div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onSnoozeAlarm}
              className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-medium text-white hover:bg-slate-700 whitespace-nowrap"
            >
              {h ? 'Snooze 5 min' : 'Snooze 5 min'}
            </button>
            <button
              type="button"
              onClick={onStopAlarm}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-xs font-medium text-white hover:bg-emerald-500 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{h ? 'Stop Alarm' : 'Stop Alarm'}</span>
            </button>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onUpdateSettings({ enabled: !settings.enabled })}
              className={`px-3.5 py-2 rounded-lg border text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                settings.enabled
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {settings.enabled ? (
                <Bell className="w-3.5 h-3.5" />
              ) : (
                <BellOff className="w-3.5 h-3.5" />
              )}
              <span>
                {settings.enabled
                  ? h
                    ? 'Alarms On'
                    : 'Alarms On'
                  : h
                  ? 'Alarms Muted'
                  : 'Alarms Muted'}
              </span>
            </button>

            <div className="text-xs text-slate-600 space-y-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-semibold text-slate-900 tabular-nums inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {formattedNow}
                </span>
                {nextReminder && settings.enabled ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">
                      {h ? 'Agla Reminder: ' : 'Next: '}
                      <strong className="font-medium text-slate-900">
                        {nextReminder.block.title}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-emerald-700 font-medium">
                      in {formatCountdown(nextReminder.secondsUntil)}
                    </span>
                  </>
                ) : (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {h
                        ? 'Alarms on karein taaki bina time dekhe tone baje'
                        : 'Turn on alarms to receive automatic tone reminders'}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onTestAlarm}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 text-emerald-700" />
              <span>{h ? 'Test Alarm Tone' : 'Test Alarm Tone'}</span>
            </button>

            {notificationPermission !== 'unsupported' &&
              notificationPermission !== 'granted' && (
                <button
                  type="button"
                  onClick={onRequestNotifications}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 whitespace-nowrap"
                >
                  {h ? 'Enable Popup Alerts' : 'Enable Popup Alerts'}
                </button>
              )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 font-medium">
              {h ? 'Alarm Tone:' : 'Alarm Tone:'}
            </span>
            <div className="flex items-center p-0.5 bg-slate-100 rounded-lg">
              {tones.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateSettings({ tone: t.id })}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                    settings.tone === t.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-slate-600">
              <Volume2 className="w-3.5 h-3.5 text-slate-500" />
              <span>{h ? 'Volume' : 'Volume'}</span>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.1}
                value={settings.volume}
                onChange={(e) =>
                  onUpdateSettings({ volume: parseFloat(e.target.value) })
                }
                className="w-20 accent-slate-900"
              />
            </label>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ voiceEnabled: !settings.voiceEnabled })
              }
              className={`px-2.5 py-1 rounded-md border font-medium transition-colors whitespace-nowrap ${
                settings.voiceEnabled
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {settings.voiceEnabled
                ? h
                  ? 'Voice Cue: On'
                  : 'Voice Cue: On'
                : h
                ? 'Voice Cue: Off'
                : 'Voice Cue: Off'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
