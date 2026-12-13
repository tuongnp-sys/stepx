export type Omen = 'gap' | 'giu' | 'gio' | 'am';

export type Direction = 'past' | 'future';

export type Labels = {
  money: string;
  status: string;
  bond: string;
};

export type Choice = {
  text: string;
  tag: string;
  result: string;
  labels?: Partial<Labels>;
};

export type StoryEvent = {
  id: string;
  day: number;
  title: string;
  requiresAny?: string[];
  pastLead?: string;
  futureLead?: string;
  body: string;
  echo?: (tags: string[]) => string | null;
  choices: [Choice, Choice];
  ending?: boolean;
};

export type Fragment = {
  id: string;
  omen: Omen;
  lines: [string, string, string];
};

export type Profile = {
  heightCm: number;
  weightKg: number | null;
  dailyGoal: number;
  onboarded: boolean;
};

export type JournalEntry = {
  date: string;
  fragmentId: string;
  lines: string[];
  omen: Omen;
};

export type LifeState = {
  lives: number;
  nextDay: number;
  finished: boolean;
  tags: string[];
  labels: Labels;
  lastResult: string | null;
  pendingOmen: Omen | null;
};

export type TodayState = {
  date: string;
  steps: number;
  chapterDone: boolean;
  fragmentId: string;
  revealed: number;
  omenApplied: boolean;
  direction: Direction | null;
};

export type SaveFile = {
  version: 1;
  profile: Profile;
  life: LifeState;
  today: TodayState;
  history: { date: string; steps: number }[];
  journal: JournalEntry[];
};

export type SensorStatus = 'checking' | 'ok' | 'unavailable' | 'denied';
