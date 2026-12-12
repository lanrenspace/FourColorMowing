import { ColorKey, COLORS, DamageColor, RGB, Resistances, normalize, resists, rgb, noBonuses, Bonuses } from './color';
import { ChapterId, CHAPTERS, CHAPTER_IDS, CHAPTER_WAVES, TRIAL_WAVES, isChapterId } from './chapters';
import { Build, CHARMS, CHARM_IDS, EQUIPMENT, EQUIPMENT_IDS, GEAR_MAX_LEVEL, TALENTS, TALENT_IDS, availableTalents, buildEffects, newBuild } from './builds';
import { RULES, SkillKey, priceAttribute, priceResistance, priceSkill, pricePermanentSkill, waveKillQuota } from './balance';

export const SAVE_VERSION = 4;
export interface ChapterProgress { highestWave: number; trialClears: number; clears: number }
export interface Profile {
  gearShards: number;
  gearEssence: number;
  build: Build;
  selectedChapter: ChapterId;
  chapters: Record<ChapterId, ChapterProgress>;
  points: number;
  attributes: RGB;
  resistanceLevels: Resistances;
  skills: Record<SkillKey, number>;
  mainColor: ColorKey;
  highestWave: number;
  rebirths: number;
  clears: number;
}
export interface Run {
  gearRevived?: boolean;
  seed: number | null;
  waveKills: number;
  stock: ShopStock | null;
  resume: RunResume | null;
  chapter: ChapterId;
  wave: number;
  completed: number;
  money: number;
  attributes: RGB;
  resistanceLevels: Resistances;
  skills: Record<SkillKey, number>;
}
export interface RunResume { x: number; y: number; hp: number; cooldowns: Record<SkillKey, number> }
export interface ShopStock { cards: readonly (ShopItemId | null)[]; rng: number; refreshes: number }
type TrialRun = Omit<Run, 'seed' | 'waveKills' | 'stock' | 'resume'>;
export interface SaveData { version: typeof SAVE_VERSION; profile: Profile; checkpoint: Run | null }
type TrialProgress = Pick<ChapterProgress, 'highestWave' | 'clears'>;
export interface TrialSaveData {
  version: 2;
  profile: Omit<Profile, 'build' | 'chapters' | 'gearShards' | 'gearEssence'> & { chapters: Record<ChapterId, TrialProgress> };
  checkpoint: TrialRun | null;
}
interface ExpeditionSaveData { version: 3; profile: Profile; checkpoint: TrialRun | null }
export interface LegacySaveData {
  version: 1;
  profile: Omit<TrialSaveData['profile'], 'chapters' | 'selectedChapter'>;
  checkpoint: Omit<TrialRun, 'chapter'> | null;
}
const newChapterProgress = (): ChapterProgress => ({ highestWave: 0, trialClears: 0, clears: 0 });
export const newProfile = (): Profile => ({
  gearShards: 0, gearEssence: 0,
  build: newBuild(), selectedChapter: 'corridor',
  chapters: { corridor: newChapterProgress(), garden: newChapterProgress() },
  points: 0, attributes: rgb(), resistanceLevels: resists(), skills: { bomb: 0, pulse: 0 },
  mainColor: 'r', highestWave: 0, rebirths: 0, clears: 0,
});
export const newRun = (chapter: ChapterId = 'corridor'): Run => ({ seed: null, waveKills: 0, stock: null, resume: null, chapter, wave: 0, completed: 0, money: 0, attributes: rgb(), resistanceLevels: resists(), skills: { bomb: 0, pulse: 0 } });
export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
export const freshSave = (): SaveData => ({ version: SAVE_VERSION, profile: newProfile(), checkpoint: null });
export const chapterUnlocked = (profile: Profile, chapter: ChapterId): boolean => {
  const rule = CHAPTERS[chapter].unlock;
  if (!rule) return true;
  const prev = profile.chapters[rule.after];
  return !!prev && (rule.trial ? prev.trialClears > 0 : prev.clears > 0);
};

export function playerColorPoints(profile: Profile, run: Run, equipmentWeight = buildEffects(profile.build).colorWeight): RGB {
  const points = rgb();
  for (const c of COLORS) points[c] = profile.attributes[c] + run.attributes[c] + equipmentWeight[c];
  return points;
}
export function playerRatio(profile: Profile, run: Run, equipmentWeight?: RGB): RGB {
  const points = playerColorPoints(profile, run, equipmentWeight);
  // The selected starter color only applies while no source supplies a color point.
  if (COLORS.every(c => points[c] === 0)) points[profile.mainColor] = 1;
  return normalize(points);
}
export function playerBonuses(profile: Profile, run: Run): Bonuses {
  const bonuses = noBonuses();
  for (const c of COLORS) bonuses.colorIncrease[c] = profile.attributes[c] * 0.05 + run.attributes[c] * 0.03;
  return bonuses;
}
export function playerResistance(profile: Profile, run: Run): Resistances {
  const result = resists();
  for (const c of [...COLORS, 'k'] as DamageColor[]) result[c] = Math.min(350, (profile.resistanceLevels[c] + run.resistanceLevels[c]) * 25);
  return result;
}
export type ShopItem = { kind: 'attribute'; color: ColorKey } | { kind: 'resistance'; color: DamageColor } | { kind: 'skill'; skill: SkillKey };
export const SHOP_ITEMS = {
  red: { kind: 'attribute', color: 'r' }, green: { kind: 'attribute', color: 'g' }, blue: { kind: 'attribute', color: 'b' },
  redGuard: { kind: 'resistance', color: 'r' }, greenGuard: { kind: 'resistance', color: 'g' },
  blueGuard: { kind: 'resistance', color: 'b' }, blackGuard: { kind: 'resistance', color: 'k' },
  bomb: { kind: 'skill', skill: 'bomb' }, pulse: { kind: 'skill', skill: 'pulse' },
} as const satisfies Record<string, ShopItem>;
export type ShopItemId = keyof typeof SHOP_ITEMS;
export const SHOP_ITEM_IDS = Object.keys(SHOP_ITEMS) as ShopItemId[];
export const SHOP_SLOTS = 3;
export const MAX_SHOP_PRICE_STEPS = 5;
export const refreshPrice = (stock: ShopStock): number => 8 + stock.refreshes * 4;

export function shopOffer(run: Run, item: ShopItem, profile?: Profile): { price: number; capped: boolean } {
  if (item.kind === 'attribute') return { price: priceAttribute(run.attributes[item.color]), capped: run.attributes[item.color] >= RULES.temporaryCap };
  if (item.kind === 'resistance') {
    const level = run.resistanceLevels[item.color];
    return { price: priceResistance(level), capped: level + (profile?.resistanceLevels[item.color] ?? 0) >= 14 };
  }
  return { price: priceSkill(item.skill, run.skills[item.skill]), capped: run.skills[item.skill] >= RULES.skillCap };
}
export function buyTemporary(run: Run, profile: Profile, item: ShopItem): boolean {
  const offer = shopOffer(run, item, profile);
  if (offer.capped || run.money < offer.price) return false;
  run.money -= offer.price;
  if (item.kind === 'attribute') run.attributes[item.color]++;
  else if (item.kind === 'resistance') run.resistanceLevels[item.color]++;
  else run.skills[item.skill]++;
  return true;
}
export type PermanentItem = { kind: 'attribute'; color: ColorKey } | { kind: 'resistance'; color: DamageColor } | { kind: 'skill'; skill: SkillKey };
export function permanentOffer(profile: Profile, item: PermanentItem): { price: number; capped: boolean } {
  if (item.kind === 'attribute') return { price: 1, capped: false };
  if (item.kind === 'resistance') return { price: 2, capped: profile.resistanceLevels[item.color] >= 14 };
  return { price: pricePermanentSkill(profile.skills[item.skill]), capped: profile.skills[item.skill] >= RULES.permanentSkillCap };
}
export function buyPermanent(profile: Profile, item: PermanentItem): boolean {
  const offer = permanentOffer(profile, item);
  if (offer.capped || profile.points < offer.price) return false;
  profile.points -= offer.price;
  if (item.kind === 'attribute') profile.attributes[item.color]++;
  else if (item.kind === 'resistance') profile.resistanceLevels[item.color]++;
  else profile.skills[item.skill]++;
  return true;
}

const integer = (v: unknown, max = Number.MAX_SAFE_INTEGER): boolean => Number.isSafeInteger(v) && (v as number) >= 0 && (v as number) <= max;
const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
function validColors(v: unknown, black: boolean, cap: number): boolean {
  return object(v) && (black ? [...COLORS, 'k'] : COLORS).every(c => integer(v[c], cap));
}
function validSkills(v: unknown, cap: number): boolean { return object(v) && integer(v.bomb, cap) && integer(v.pulse, cap); }
function validBase(value: Record<string, unknown>, maxWaves: number): boolean {
  if (!object(value.profile)) return false;
  const p = value.profile;
  if (!integer(p.points) || !validColors(p.attributes, false, Number.MAX_SAFE_INTEGER) || !validColors(p.resistanceLevels, true, 14)
    || !validSkills(p.skills, 10) || !COLORS.includes(p.mainColor as ColorKey) || !integer(p.highestWave, maxWaves)
    || !integer(p.rebirths) || !integer(p.clears)) return false;
  if (value.checkpoint === null) return true;
  const r = value.checkpoint;
  return object(r) && integer(r.completed, maxWaves - 1) && r.wave === r.completed && integer(r.money)
    && validColors(r.attributes, false, 20) && validColors(r.resistanceLevels, true, 14) && validSkills(r.skills, 5);
}
function validChapterSave(value: Record<string, unknown>, version: 2 | 3 | 4): boolean {
  const maxWaves = version === 2 ? TRIAL_WAVES : CHAPTER_WAVES;
  if (!validBase(value, maxWaves)) return false;
  const profile = value.profile as Record<string, unknown>;
  if (!isChapterId(profile.selectedChapter) || !object(profile.chapters)) return false;
  const chapters = profile.chapters;
  for (const id of CHAPTER_IDS) {
    const progress = chapters[id];
    if (!object(progress) || !integer(progress.highestWave, maxWaves) || !integer(progress.clears)) return false;
    if ((progress.clears as number) > 0 && progress.highestWave !== maxWaves) return false;
    if (version !== 2 && (!integer(progress.trialClears)
      || (progress.trialClears as number) < (progress.clears as number)
      || ((progress.trialClears as number) > 0 && (progress.highestWave as number) < TRIAL_WAVES))) return false;
  }
  const chapterProgress = chapters as unknown as Record<ChapterId, ChapterProgress>;
  if (profile.clears !== chapterProgress.corridor.clears + chapterProgress.garden.clears
    || profile.highestWave !== Math.max(...CHAPTER_IDS.map(id => chapterProgress[id].highestWave))) return false;
  const gardenUnlocked = (version === 2 ? chapterProgress.corridor.clears : chapterProgress.corridor.trialClears) > 0;
  if (!gardenUnlocked && (profile.selectedChapter === 'garden' || chapterProgress.garden.highestWave > 0)) return false;
  if (value.checkpoint === null) return true;
  const run = value.checkpoint as Record<string, unknown>;
  return run.chapter === profile.selectedChapter
    && (run.completed as number) < (version === 2 ? TRIAL_WAVES : CHAPTERS[profile.selectedChapter].waves);
}

function validBuild(profile: Profile): boolean {
  const build = profile.build;
  if (!object(build) || !Array.isArray(build.equipment) || build.equipment.length !== 2
    || !Array.isArray(build.charms) || build.charms.length !== 2 || !Array.isArray(build.talents)) return false;
  if (!integer(profile.gearShards) || !integer(profile.gearEssence) || !object(build.gearLevels)
    || Object.keys(build.gearLevels).length !== EQUIPMENT_IDS.length) return false;
  for (const id of EQUIPMENT_IDS) {
    const level = build.gearLevels[id];
    if (!integer(level, GEAR_MAX_LEVEL) || level < 1 || (level > 1 && profile.highestWave < EQUIPMENT[id].wave)) return false;
  }
  const [first, second] = build.equipment;
  if (first !== null && first === second) return false;
  for (const id of build.equipment) {
    if (id !== null && (!EQUIPMENT_IDS.includes(id) || profile.highestWave < EQUIPMENT[id].wave)) return false;
  }
  for (const id of build.charms) {
    if (id !== null && (!CHARM_IDS.includes(id) || profile.highestWave < CHARMS[id].wave)) return false;
  }
  const [a, b] = build.charms;
  if (a !== null && b !== null && CHARMS[a].group === CHARMS[b].group) return false;
  if (new Set(build.talents).size !== build.talents.length || availableTalents(profile) < 0) return false;
  return build.talents.every(id => {
    if (!TALENT_IDS.includes(id)) return false;
    const prerequisite = TALENTS[id].requires;
    return !prerequisite || build.talents.includes(prerequisite);
  });
}

function validRunState(run: Run, profile: Profile): boolean {
  if (run.gearRevived !== undefined && typeof run.gearRevived !== 'boolean') return false;
  const { seed, waveKills, stock, resume } = run;
  if (!integer(waveKills) || (seed !== null && !integer(seed, 0xffffffff))) return false;
  if (seed === null) return waveKills === 0 && stock === null && resume === null;
  if (waveKills >= waveKillQuota(run.completed + 1, run.chapter, seed)) return false;
  if (!object(stock) || !integer(stock.rng, 0xffffffff) || !integer(stock.refreshes, MAX_SHOP_PRICE_STEPS)
    || !Array.isArray(stock.cards) || stock.cards.length !== SHOP_SLOTS) return false;
  const cards = stock.cards.filter(id => id !== null);
  if (new Set(cards).size !== cards.length || !cards.every(id => SHOP_ITEM_IDS.includes(id))) return false;
  if (resume === null) return waveKills === 0;
  return (object(resume) && Number.isFinite(resume.x) && Number.isFinite(resume.y)
    && Number.isFinite(resume.hp) && resume.hp > 0 && resume.hp <= RULES.playerHp + buildEffects(profile.build).maxHp
    && object(resume.cooldowns) && (['bomb', 'pulse'] as const).every(key =>
      Number.isFinite(resume.cooldowns[key]) && resume.cooldowns[key] >= 0 && resume.cooldowns[key] <= 3));
}
export function validateSave(value: unknown): value is SaveData {
  return object(value) && value.version === SAVE_VERSION && validChapterSave(value, SAVE_VERSION)
    && validBuild(value.profile as Profile) && (value.checkpoint === null || validRunState(value.checkpoint as Run, value.profile as Profile));
}
function upgradeRun(checkpoint: TrialRun | null): Run | null {
  if (!checkpoint) return null;
  return { ...checkpoint, seed: null, waveKills: 0, stock: null, resume: null };
}

/** Legacy trial clears retain chapter access and count toward wave-15 rewards. */
export function migrateSave(value: unknown): SaveData | null {
  if (!object(value)) return null;
  if (value.version === 3 || value.version === SAVE_VERSION) {
    if (!object(value.profile) || !object(value.profile.build)) return null;
    const save = clone(value);
    const profile = save.profile as Profile;
    // Pre-equipment saves lack all three fields. Do not repair partially corrupt data.
    if (profile.gearShards === undefined && profile.gearEssence === undefined && profile.build.gearLevels === undefined) {
      profile.gearShards = profile.gearEssence = 0;
      profile.build.gearLevels = newBuild().gearLevels;
    }
    if (save.version === 3 && validChapterSave(save, 3)) {
      save.checkpoint = upgradeRun((save as unknown as ExpeditionSaveData).checkpoint);
      save.version = SAVE_VERSION;
    }
    return validateSave(save) ? save : null;
  }
  let trial: TrialSaveData;
  if (value.version === 1 && validBase(value, TRIAL_WAVES)) {
    const legacy = clone(value) as unknown as LegacySaveData;
    const highestWave = legacy.profile.clears > 0 ? TRIAL_WAVES : legacy.profile.highestWave;
    trial = {
      version: 2,
      profile: { ...legacy.profile, highestWave, selectedChapter: 'corridor', chapters: {
        corridor: { highestWave, clears: legacy.profile.clears },
        garden: { highestWave: 0, clears: 0 },
      } },
      checkpoint: legacy.checkpoint ? { ...legacy.checkpoint, chapter: 'corridor' } : null,
    };
  } else if (value.version === 2 && validChapterSave(value, 2)) {
    trial = clone(value) as unknown as TrialSaveData;
  } else return null;

  const progress = (chapter: ChapterId): ChapterProgress => ({
    highestWave: trial.profile.chapters[chapter].highestWave,
    trialClears: trial.profile.chapters[chapter].clears,
    clears: 0,
  });
  const save: SaveData = {
    version: SAVE_VERSION,
    profile: { ...trial.profile, gearShards: 0, gearEssence: 0, build: newBuild(), clears: 0,
      chapters: { corridor: progress('corridor'), garden: progress('garden') } },
    checkpoint: upgradeRun(trial.checkpoint),
  };
  return validateSave(save) ? save : null;
}
