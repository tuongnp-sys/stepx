import { EVENTS, FRAGMENTS, OMEN_LINE } from './content';
import type { Choice, Direction, LifeState, Omen, SaveFile, StoryEvent, TodayState } from './types';

export const GOAL_MIN = 4000;
export const GOAL_MAX = 12000;
export const GOAL_STEP = 500;

export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatToday(date = new Date()): string {
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

function hashDate(date: string): number {
  let h = 0;
  for (const char of date) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return h;
}

export function fragmentForDate(date: string) {
  return FRAGMENTS[hashDate(date) % FRAGMENTS.length];
}

export function fragmentById(id: string) {
  return FRAGMENTS.find((item) => item.id === id) ?? FRAGMENTS[0];
}

export function fragmentRevealCount(steps: number, goal: number): number {
  if (steps < goal + 1000) return 0;
  if (steps < goal + 2000) return 1;
  if (steps < goal + 3000) return 2;
  return 3;
}

export function clampGoal(goal: number): number {
  const snapped = Math.round(goal / GOAL_STEP) * GOAL_STEP;
  return Math.min(GOAL_MAX, Math.max(GOAL_MIN, snapped));
}

export function freshLife(lives = 1): LifeState {
  return {
    lives,
    nextDay: 0,
    finished: false,
    tags: [],
    labels: { money: 'chưa kể', status: 'mới đến', bond: 'một mình' },
    lastResult: null,
    pendingOmen: null,
  };
}

export function freshToday(date: string): TodayState {
  return {
    date,
    steps: 0,
    chapterDone: false,
    fragmentId: fragmentForDate(date).id,
    revealed: 0,
    omenApplied: false,
    direction: null,
  };
}

export function createSave(date = todayKey()): SaveFile {
  return {
    version: 1,
    profile: { heightCm: 165, weightKg: null, dailyGoal: 7000, onboarded: false },
    life: freshLife(),
    today: freshToday(date),
    history: [],
    journal: [],
  };
}

export function selectEvent(life: LifeState): StoryEvent | null {
  if (life.finished || life.nextDay > 21) return null;
  const pool = EVENTS.filter((event) => event.day === life.nextDay);
  const matched = pool.filter((event) => {
    if (event.requiresAny && !event.requiresAny.some((tag) => life.tags.includes(tag))) return false;
    return true;
  });
  return matched[0] ?? null;
}

export function canOpenChapter(save: SaveFile): boolean {
  if (save.life.finished) return false;
  if (save.life.nextDay === 0) return true;
  if (save.life.nextDay > 21) return false;
  if (save.today.chapterDone) return false;
  return save.today.steps >= save.profile.dailyGoal;
}

export function applyTag(tags: string[], tag: string): string[] {
  const next = tags.includes(tag) ? [...tags] : [...tags, tag];
  if (tag !== 'doi_y') return next;
  const hasPaper = next.includes('giu_giay');
  const hasKey = next.includes('giu_chia');
  const stripped = next.filter((item) => item !== 'giu_giay' && item !== 'giu_chia');
  if (hasPaper && !hasKey) return [...stripped, 'giu_chia'];
  if (hasKey && !hasPaper) return [...stripped, 'giu_giay'];
  return next;
}

export function heirLine(tags: string[]): string {
  if (tags.includes('viet_dong')) return 'Kiếp trước để lại một dòng mực. Nét chữ còn, người viết thì đi.';
  if (tags.includes('doi_y')) return 'Kiếp trước đổi ý vào phút cuối. Trên bàn vẫn hai thứ, không thứ nào nguyên.';
  if (tags.includes('giu_chia') && !tags.includes('giu_giay')) {
    return 'Chìa khóa kiếp trước ấm. Cửa thì là cửa khác.';
  }
  if (tags.includes('giu_giay')) return 'Góc giấy kiếp trước còn quăn. Người sau chưa kịp đọc.';
  return 'Kiếp trước khép nhẹ. Trên bàn còn một khoảng trống.';
}

export function applyChoice(save: SaveFile, choice: Choice, direction: Direction | null): SaveFile {
  const event = selectEvent(save.life);
  if (!event) return save;
  const finished = event.day === 21;
  const nextDay = event.day === 0 ? 1 : finished ? 22 : event.day + 1;
  return {
    ...save,
    life: {
      ...save.life,
      tags: applyTag(save.life.tags, choice.tag),
      labels: { ...save.life.labels, ...choice.labels },
      lastResult: choice.result,
      nextDay,
      finished,
      pendingOmen: event.day >= 1 ? null : save.life.pendingOmen,
    },
    today: {
      ...save.today,
      chapterDone: event.day === 0 ? save.today.chapterDone : true,
      direction: direction ?? save.today.direction,
    },
  };
}

export function rebirth(save: SaveFile): SaveFile {
  const line = heirLine(save.life.tags);
  return {
    ...save,
    life: {
      ...freshLife(save.life.lives + 1),
      lastResult: line,
      labels: { money: 'còn một chút', status: 'người đến sau', bond: 'một mình' },
    },
  };
}

function withSteps(save: SaveFile, steps: number): SaveFile {
  const revealed = fragmentRevealCount(steps, save.profile.dailyGoal);
  let life = save.life;
  let omenApplied = save.today.omenApplied;
  if (revealed >= 3 && !omenApplied) {
    life = { ...life, pendingOmen: fragmentById(save.today.fragmentId).omen };
    omenApplied = true;
  }
  const journal = syncJournal(save.journal, save.today.date, save.today.fragmentId, revealed);
  return {
    ...save,
    life,
    journal,
    today: { ...save.today, steps, revealed, omenApplied },
  };
}

export function addSteps(save: SaveFile, amount: number): SaveFile {
  if (amount <= 0) return save;
  return withSteps(save, save.today.steps + amount);
}

export function setSteps(save: SaveFile, steps: number): SaveFile {
  return withSteps(save, Math.max(0, Math.round(steps)));
}

export function syncJournal(
  journal: SaveFile['journal'],
  date: string,
  fragmentId: string,
  revealed: number,
): SaveFile['journal'] {
  if (revealed <= 0) return journal.filter((entry) => entry.date !== date);
  const fragment = fragmentById(fragmentId);
  const entry = {
    date,
    fragmentId,
    lines: fragment.lines.slice(0, revealed),
    omen: fragment.omen,
  };
  return [entry, ...journal.filter((item) => item.date !== date)].slice(0, 40);
}

export function rollForward(save: SaveFile, date: string): SaveFile {
  if (save.today.date === date) return save;
  const history = [...save.history, { date: save.today.date, steps: save.today.steps }].slice(-60);
  const journal = syncJournal(save.journal, save.today.date, save.today.fragmentId, save.today.revealed);
  return { ...save, history, journal, today: freshToday(date) };
}

export function shoeLine(save: SaveFile): string {
  const { steps } = save.today;
  const goal = save.profile.dailyGoal;
  const memory = save.life.lastResult;
  const thousands = Math.floor(steps / 1000);

  if (save.life.finished) {
    return memory ?? 'Kiếp này đã khép. Bàn còn một chỗ trống.';
  }
  if (save.life.nextDay === 0 && save.life.lives === 1 && !memory) {
    return 'Trên bàn còn hai thứ. Cậu chưa cầm. Đi hay đứng, đêm nay vẫn mở được.';
  }
  if (steps >= goal + 3000) {
    return memory
      ? `Nhiễu đủ ba dòng. ${memory}`
      : 'Nhiễu đủ ba dòng. Mình nhận nhiễu, không nhận số. Điềm đã gác cho ngày mai.';
  }
  if (steps >= goal + 2000) {
    return 'Thêm một dòng. Cảnh vẫn không khép.';
  }
  if (steps >= goal + 1000) {
    return 'Mảnh bắt đầu hiện. Mình nhận nhiễu, không nhận số.';
  }
  if (steps >= goal && !save.today.chapterDone && save.life.nextDay > 0) {
    return memory ? `Đủ một ngày. ${memory}` : 'Đủ một ngày. Cổng đang mở, nếu cậu muốn bước vào.';
  }
  if (thousands >= 1 && memory) {
    return `${formatMark(thousands)} nghìn bước. ${memory}`;
  }
  if (memory && steps < 1000) return memory;
  if (steps === 0) return 'Giày còn ấm. Vòng hôm nay đang trống.';
  const left = Math.max(0, goal - steps);
  return `Đang đi. Còn ${left.toLocaleString('vi-VN')} bước nữa thì một ngày trong kiếp này mở ra.`;
}

function formatMark(thousands: number): string {
  return new Intl.NumberFormat('vi-VN').format(thousands);
}

export function weekDays(save: SaveFile, today = todayKey()) {
  const map = new Map(save.history.map((item) => [item.date, item.steps]));
  if (save.today.date === today) map.set(today, save.today.steps);
  const [year, month, day] = today.split('-').map(Number);
  const base = new Date(year, month - 1, day);
  const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(base);
    date.setDate(base.getDate() - (6 - index));
    const key = todayKey(date);
    return { date: key, steps: map.get(key) ?? 0, label: labels[date.getDay()] };
  });
}

export function omenSentence(omen: Omen | null): string | null {
  if (!omen) return null;
  return OMEN_LINE[omen];
}

export function chapterButtonLabel(save: SaveFile): string | null {
  if (save.life.finished) return 'Sang kiếp sau';
  if (save.life.nextDay === 0) return save.life.lives > 1 ? 'Mở đêm kiếp này' : 'Mở đoạn đêm';
  if (save.today.chapterDone) return null;
  if (save.today.steps >= save.profile.dailyGoal) return 'Mở một ngày';
  return null;
}

export function livedDays(life: LifeState): number {
  if (life.finished) return 21;
  return Math.max(0, life.nextDay - 1);
}
