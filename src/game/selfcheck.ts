import { addSteps, applyChoice, canOpenChapter, createSave, fragmentRevealCount, rebirth, rollForward, selectEvent } from './engine';

const save = createSave('2026-12-12');
if (canOpenChapter(save) !== true) throw new Error('prologue should be open');
if (selectEvent(save.life)?.id !== 'p0') throw new Error('missing prologue');

const prologue = selectEvent(save.life)!;
const afterPrologue = applyChoice(save, prologue.choices[0], null);
if (afterPrologue.today.chapterDone) throw new Error('prologue must not close the day');
if (afterPrologue.life.tags.includes('giu_giay') !== true) throw new Error('tag missing');
if (selectEvent(afterPrologue.life)?.id !== 'd1-giay') throw new Error('branch giay');

const withKey = applyChoice(save, selectEvent(save.life)!.choices[1], null);
if (selectEvent(withKey.life)?.id !== 'd1-chia') throw new Error('branch chia');

const walked = addSteps(afterPrologue, 7000);
if (!canOpenChapter(walked)) throw new Error('goal should open chapter');
if (fragmentRevealCount(walked.today.steps, walked.profile.dailyGoal) !== 0) throw new Error('fragment early');
const lined = addSteps(walked, 3000);
if (lined.today.revealed !== 3) throw new Error('fragment lines');
if (lined.life.pendingOmen == null) throw new Error('omen missing');

const day = applyChoice(walked, selectEvent(walked.life)!.choices[0], 'past');
if (!day.today.chapterDone) throw new Error('chapter should close');
if (canOpenChapter(day)) throw new Error('second chapter same day');

let swapped = applyChoice(afterPrologue, selectEvent(afterPrologue.life)!.choices[0], null);
swapped = { ...swapped, life: { ...swapped.life, nextDay: 17, tags: ['giu_giay'] } };
const changed = applyChoice(swapped, selectEvent(swapped.life)!.choices[1], 'future');
if (changed.life.tags.includes('giu_chia') !== true) throw new Error('doi_y should take the key');
if (changed.life.tags.includes('giu_giay')) throw new Error('doi_y should release the paper');

const next = rebirth(changed);
if (next.life.lives !== 2) throw new Error('life count');
if (next.life.nextDay !== 0) throw new Error('new life should open at night');
if (next.life.tags.length !== 0) throw new Error('tags should not carry as mechanics');

const rolled = rollForward(lined, '2026-12-13');
if (rolled.today.steps !== 0) throw new Error('new day steps');
if (rolled.history.at(-1)?.steps !== 10000) throw new Error('history');

console.log('engine ok');
