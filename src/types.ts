export type ShiftPhase = 'day' | 'night' | 'transition';
export type DietType = 'veg' | 'egg' | 'nonveg';
export type Language = 'hinglish' | 'english';
export type NavTab = 'timeline' | 'gym' | 'diet' | 'recovery';

export type TimelineCategory = 'wake' | 'meal' | 'duty' | 'gym' | 'recovery' | 'sleep';
export type AlarmTone = 'chime' | 'bell' | 'pulse';

export interface AlarmSettings {
  enabled: boolean;
  tone: AlarmTone;
  volume: number;
  voiceEnabled: boolean;
  disabledBlockIds: Record<string, boolean>;
}

export interface TimelineBlock {
  id: string;
  timeRange: string;
  startMinutes?: number;
  durationLabel: string;
  category: TimelineCategory;
  title: string;
  subtitle: string;
  details: string[];
  tip?: string;
}

export interface ExerciseItem {
  name: string;
  setsReps: string;
  rest: string;
  note: string;
}

export interface WorkoutDay {
  id: string;
  dayLabel: string;
  focus: string;
  duration: string;
  isRestDay: boolean;
  rpeTarget: string;
  warmup: string;
  exercises: ExerciseItem[];
  recoveryNote: string;
}

export interface MealSlot {
  id: string;
  slotName: string;
  time: string;
  caloriesEstimate: string;
  proteinEstimate: string;
  baseDesiPlate: string;
  proteinUpgrade: string;
  glowBenefit: string;
  avoidNote: string;
}

export interface RecoveryRule {
  id: string;
  title: string;
  timing: string;
  description: string;
}

export interface TransitionStep {
  phase: string;
  title: string;
  plan: string[];
}
