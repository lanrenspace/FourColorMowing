import { CHAPTERS, CHAPTER_WAVES, TRIAL_WAVES, ChapterId, isChapterId } from './chapters';
import { ColorKey, DamageColor, RGB, rgb } from './color';

export const RULES = {
  width: 1280, height: 720,
  maxWaves: CHAPTER_WAVES, rebirthWave: 5, fixedStep: 1 / 60,
  playerHp: 100, playerSpeed: 265, playerRadius: 14, playerAttackRange: 360,
  baseDamage: 42, attacksPerSecond: 4.2, bulletSpeed: 810,
  temporaryCap: 20, skillCap: 5, permanentSkillCap: 10,
  attributePrice: 6, resistancePrice: 8,
} as const;
export type SkillKey = 'bomb' | 'pulse';
export const SKILLS: Record<SkillKey, { name: string; cooldown: number; unlockPrice: number; baseDamage: number; range: number }> = {
  bomb: { name: '炸弹', cooldown: 3, unlockPrice: 20, baseDamage: 105, range: 430 },
  pulse: { name: '波', cooldown: 2.5, unlockPrice: 20, baseDamage: 70, range: 169 },
};
export const COLOR_NAMES: Record<DamageColor, string> = { r: '红', g: '绿', b: '蓝', k: '黑' };
export const SINGLE: Record<ColorKey, RGB> = { r: rgb(1, 0, 0), g: rgb(0, 1, 0), b: rgb(0, 0, 1) };
export const priceAttribute = (level: number): number => Math.ceil(RULES.attributePrice * 1.15 ** level);
export const priceResistance = (level: number): number => Math.ceil(RULES.resistancePrice * 1.15 ** level);
export const priceSkill = (key: SkillKey, level: number): number => level === 0 ? SKILLS[key].unlockPrice : 14 + level * 10;
export const pricePermanentSkill = (level: number): number => 3 + level * 2;

export type EnemyKind = 'shooter' | 'charger' | 'fan' | 'boss';
interface WaveLayout { title: string; pattern: readonly EnemyKind[]; elite: boolean; boss?: boolean }
export const WAVE_LAYOUTS: readonly WaveLayout[] = [
  { title:'初见赤晶', pattern:['shooter'], elite:false },
  { title:'错位弹道', pattern:['shooter'], elite:false },
  { title:'交叉火线', pattern:['shooter'], elite:false },
  { title:'苍蓝回声', pattern:['shooter'], elite:false },
  { title:'精英试炼', pattern:['shooter'], elite:true },
  { title:'冲锋预兆', pattern:['charger','shooter','shooter','shooter'], elite:false },
  { title:'散射晶片', pattern:['fan','shooter','shooter','charger'], elite:false },
  { title:'侧翼夹击', pattern:['charger','shooter','fan','shooter'], elite:false },
  { title:'双重压力', pattern:['fan','shooter','charger','shooter'], elite:false },
  { title:'精英回响', pattern:['charger','shooter','fan','shooter'], elite:true },
  { title:'密集交织', pattern:['fan','shooter','charger','shooter','shooter'], elite:false },
  { title:'移动考验', pattern:['charger','shooter','fan','shooter'], elite:false },
  { title:'晶阵风暴', pattern:['fan','shooter','shooter','charger'], elite:false },
  { title:'终门守卫', pattern:['charger','shooter','fan','shooter'], elite:true },
  { title:'回廊之心', pattern:['boss'], elite:true, boss:true },
];
export const GARDEN_LAYOUTS: typeof WAVE_LAYOUTS = [
  { title:'翠蓝入口', pattern:['shooter'], elite:false },
  { title:'双棱夹击', pattern:['shooter','charger','shooter'], elite:false },
  { title:'初识折射', pattern:['fan','shooter','shooter'], elite:false },
  { title:'蓝晶冲线', pattern:['charger','shooter','fan','shooter'], elite:false },
  { title:'庭院守望', pattern:['fan','shooter','charger'], elite:true },
  { title:'绿棱交织', pattern:['fan','shooter','shooter'], elite:false },
  { title:'晶阵侧袭', pattern:['charger','fan','shooter'], elite:false },
  { title:'三色回折', pattern:['shooter','fan','charger','shooter'], elite:false },
  { title:'折光回旋', pattern:['fan','charger','shooter'], elite:false },
  { title:'棱镜守卫', pattern:['charger','fan','shooter'], elite:true },
  { title:'交错庭径', pattern:['fan','shooter','charger','shooter'], elite:false },
  { title:'晶簇包围', pattern:['charger','shooter','fan'], elite:false },
  { title:'折射风暴', pattern:['fan','shooter','charger','shooter'], elite:false },
  { title:'棱心前哨', pattern:['fan','charger','shooter'], elite:true },
  { title:'折光棱心', pattern:['boss'], elite:true, boss:true },
];
interface StageLayout {
  title: string;
  guardian: string;
  pattern: readonly EnemyKind[];
}
const EXPEDITION_STAGES: Record<ChapterId, readonly StageLayout[]> = {
  corridor: [
    { title: '远门火线', guardian: '远门守卫', pattern: ['shooter', 'shooter', 'charger', 'fan'] },
    { title: '穿行晶阵', guardian: '巡廊之锋', pattern: ['charger', 'shooter', 'charger', 'fan'] },
    { title: '共振回路', guardian: '双回路守卫', pattern: ['fan', 'shooter', 'fan', 'charger', 'shooter'] },
    { title: '黑曜狭道', guardian: '黑曜门核', pattern: ['charger', 'charger', 'fan', 'shooter'] },
    { title: '断层伏击', guardian: '断层巨晶', pattern: ['shooter', 'fan', 'charger', 'charger', 'fan'] },
    { title: '回声尽头', guardian: CHAPTERS.corridor.finalBossName, pattern: ['fan', 'charger', 'shooter', 'fan'] },
  ],
  garden: [
    { title: '折枝弹径', guardian: '折枝守卫', pattern: ['fan', 'shooter', 'charger', 'shooter'] },
    { title: '双棱围猎', guardian: '并棱卫', pattern: ['fan', 'fan', 'charger', 'shooter'] },
    { title: '逆光花圃', guardian: '逆光花核', pattern: ['charger', 'fan', 'shooter', 'charger', 'fan'] },
    { title: '镜面交织', guardian: '镜面守望者', pattern: ['fan', 'shooter', 'fan', 'fan', 'charger'] },
    { title: '棱网涌动', guardian: '棱网统领', pattern: ['charger', 'fan', 'charger', 'fan', 'shooter'] },
    { title: '万象深处', guardian: CHAPTERS.garden.finalBossName, pattern: ['fan', 'fan', 'charger', 'fan', 'shooter'] },
  ],
};

function expeditionWave(wave: number, chapter: ChapterId) {
  const garden = chapter === 'garden';
  const stage = Math.min(5, Math.floor((wave - 16) / 10));
  const layout = EXPEDITION_STAGES[chapter][stage];
  const boss = wave % 10 === 0;
  const elite = !boss && wave % 5 === 0;
  const flank = wave % 3 === 0;
  const pattern: readonly EnemyKind[] = boss ? ['boss'] : flank ? [...layout.pattern, 'charger'] : layout.pattern;
  const elapsed = wave - TRIAL_WAVES;
  return {
    title: boss ? layout.guardian : `${layout.title}${elite ? ' · 精英' : flank ? ' · 侧袭' : ''}`,
    pattern, boss, elite, stage: stage + 2,
    count: boss ? 1 : Math.min(26, 15 + stage * 2 + wave % 3),
    hp: 52 * 1.12 ** 4 * 1.31 ** 10 * 1.026 ** elapsed,
    damage: 28 + stage * 2.5 + (elite ? 1 : 0),
    interval: Math.max(1.32, (garden ? 1.85 : 1.75) - stage * 0.07),
    projectileSpeed: 285 + stage * 7,
    reward: 8 + stage * 2,
    resistance: Math.min(290, (garden ? 130 : 102) + elapsed * 3),
    crossResistance: garden ? 48 + stage * 10 : stage * 8,
    fanCount: garden ? 4 + Number(stage >= 3) : 3 + Number(stage >= 3),
    fanSpread: garden ? 0.2 : 0.23,
  };
}

/** 第一章《残响回廊》7 位首领。形态与配色来自 ui/第一章《残响回廊》7 大 Boss 设计稿；
 * colors 依次染给外层 / 中层 / 内核，混色首领的扇射子弹按序号轮换颜色。 */
export interface CorridorBoss {
  colors: readonly DamageColor[];
  sides: readonly [number, number, number];
  moveSpeed: number;
  fanCount: number; fanSpreadDeg: number; fanWarn: number;
  dashSpeed: number; dashWarn: number; dashDistance: number; comboDashes: number;
}
/** 离玩家小于此距离时跳过扇射，强制冲锋拉开身位。 */
export const BOSS_MIN_SAFE_DISTANCE = 190;
export const BOSS_TINT: Record<DamageColor, string> = { r: '#FF3B5C', g: '#2EE68A', b: '#3B82F6', k: '#8B5CF6' };
export const CORRIDOR_BOSSES: Readonly<Record<number, CorridorBoss>> = {
  15: { colors: ['r'], sides: [6, 6, 6], moveSpeed: 40, fanCount: 5, fanSpreadDeg: 44, fanWarn: 1.0, dashSpeed: 360, dashWarn: 1.0, dashDistance: 300, comboDashes: 1 },
  20: { colors: ['g'], sides: [3, 6, 6], moveSpeed: 48, fanCount: 5, fanSpreadDeg: 55, fanWarn: 0.95, dashSpeed: 400, dashWarn: 0.95, dashDistance: 340, comboDashes: 1 },
  30: { colors: ['b'], sides: [3, 6, 6], moveSpeed: 44, fanCount: 5, fanSpreadDeg: 70, fanWarn: 0.95, dashSpeed: 380, dashWarn: 0.9, dashDistance: 360, comboDashes: 2 },
  40: { colors: ['r', 'g'], sides: [6, 6, 6], moveSpeed: 52, fanCount: 6, fanSpreadDeg: 80, fanWarn: 0.9, dashSpeed: 440, dashWarn: 0.85, dashDistance: 380, comboDashes: 2 },
  50: { colors: ['b', 'g'], sides: [8, 6, 6], moveSpeed: 54, fanCount: 7, fanSpreadDeg: 90, fanWarn: 0.85, dashSpeed: 460, dashWarn: 0.85, dashDistance: 400, comboDashes: 2 },
  60: { colors: ['k'], sides: [6, 6, 6], moveSpeed: 56, fanCount: 7, fanSpreadDeg: 100, fanWarn: 0.8, dashSpeed: 500, dashWarn: 0.8, dashDistance: 420, comboDashes: 2 },
  70: { colors: ['r', 'g', 'b'], sides: [6, 3, 6], moveSpeed: 60, fanCount: 7, fanSpreadDeg: 110, fanWarn: 0.8, dashSpeed: 520, dashWarn: 0.75, dashDistance: 440, comboDashes: 3 },
};
export function corridorBoss(chapter: ChapterId, wave: number): CorridorBoss | undefined {
  return chapter === 'corridor' ? CORRIDOR_BOSSES[wave] : undefined;
}

/** Shared by the warning renderer and the actual boss shot pattern. */
export function bossVolleyOffsets(chapter: ChapterId, wave: number, enraged: boolean): number[] {
  const profile = corridorBoss(chapter, wave);
  if (profile) {
    const count = profile.fanCount + (enraged ? 2 : 0), spread = profile.fanSpreadDeg * Math.PI / 180;
    return Array.from({ length: count }, (_, i) => count > 1 ? -spread / 2 + spread * i / (count - 1) : 0);
  }
  const advanced = Number(wave >= 50);
  const count = (chapter === 'garden' ? (enraged ? 5 : 3) : (enraged ? 7 : 5)) + advanced * 2;
  const spacing = chapter === 'garden' ? 0.13 : 0.19;
  const lobes = chapter === 'garden' ? [-Math.PI / 3, 0, Math.PI / 3] : [0];
  return lobes.flatMap(offset => Array.from({ length: count }, (_, i) => offset + (i - (count - 1) / 2) * spacing));
}

export function waveKillQuota(wave: number, chapter: ChapterId, seed: number): number {
  const config = waveConfig(wave, chapter);
  if (config.boss) return 1;
  const mixed = Math.imul(seed ^ Math.imul(wave, 0x9e3779b1), 0x85ebca6b);
  const variation = ((mixed ^ (mixed >>> 16)) >>> 0) % 5 - 2;
  return Math.max(4, config.count + variation);
}

export function waveConfig(wave: number, chapter: ChapterId = 'corridor') {
  if (!isChapterId(chapter)) throw new RangeError('Invalid chapter');
  if (!Number.isInteger(wave) || wave < 1 || wave > RULES.maxWaves) throw new RangeError('Invalid wave');
  if (wave > TRIAL_WAVES) return expeditionWave(wave, chapter);
  const garden = chapter === 'garden';
  const layout = (garden ? GARDEN_LAYOUTS : WAVE_LAYOUTS)[wave - 1];
  return { ...layout, stage: 1,
    count: layout.boss ? 1 : 6 + Math.floor((wave - 1) * 0.7),
    hp: wave <= 5 ? 52 * 1.12 ** (wave - 1) : 52 * 1.12 ** 4 * 1.31 ** (wave - 5),
    damage: wave <= 5 ? 4 + wave * 0.7 : 11 + (wave - 5) * 1.7,
    interval: wave <= 5 ? 2.8 : Math.max(1.25, 2.3 - (wave - 6) * 0.09),
    projectileSpeed: wave <= 5 ? 155 : Math.min(305, 180 + wave * 7),
    reward: 3 + Math.floor((wave - 1) / 3),
    resistance: Math.min(290, (garden ? 40 : 12) + wave * 6),
    crossResistance: garden ? 18 + wave * 2 : 0,
    fanCount: garden ? 4 : 3,
    fanSpread: garden ? 0.2 : 0.23,
  };
}
