import type { Profile } from './progression';
import { RGB, rgb } from './color';
import { CHAPTER_IDS } from './chapters';

export const EQUIPMENT_IDS = ['rubyLens', 'verdantRotor', 'sapphirePrism', 'ivoryPlating', 'blackSeal', 'echoCore'] as const;
export type EquipmentId = typeof EQUIPMENT_IDS[number];
export const CHARM_IDS = ['wildfire', 'stillwater', 'quickstep', 'echoWard', 'fortune'] as const;
export type CharmId = typeof CHARM_IDS[number];
export const TALENT_IDS = ['redFocus', 'greenTempo', 'blueControl', 'coreArmor', 'skillResonance', 'salvage', 'prismHeart', 'voidDiscipline'] as const;
export type TalentId = typeof TALENT_IDS[number];
export type BuildSlot = 0 | 1;
export type BuildItem =
  | { kind: 'equipment'; slot: BuildSlot; id: EquipmentId | null }
  | { kind: 'charm'; slot: BuildSlot; id: CharmId | null };

type EffectKey = 'increase' | 'redIncrease' | 'redWeight' | 'greenWeight' | 'blueWeight' | 'attackSpeed' | 'skillDamage' | 'damageTaken' | 'maxHp'
  | 'moveSpeed' | 'coinBonus' | 'blueSlow' | 'cooldownReduction' | 'blackIncrease';
type Modifiers = Partial<Record<EffectKey, number>>;
interface EffectSpec { name: string; description: string; effects: Modifiers }
interface MilestoneSpec extends EffectSpec { wave: number }
interface TalentSpec extends EffectSpec { requires?: TalentId }

export const EQUIPMENT: Record<EquipmentId, MilestoneSpec> = {
  rubyLens: { name: '赤曜透镜', wave: 20, description: '红色属性 +1 · 红色增伤 +10%', effects: { redWeight: 1, redIncrease: 0.1 } },
  verdantRotor: { name: '翠速转子', wave: 30, description: '绿色属性 +1 · 普攻速度 +8%', effects: { greenWeight: 1, attackSpeed: 0.08 } },
  sapphirePrism: { name: '苍蓝棱镜', wave: 40, description: '蓝色属性 +1 · 蓝色减速 +20%', effects: { blueWeight: 1, blueSlow: 0.2 } },
  ivoryPlating: { name: '白瓷甲片', wave: 50, description: '生命 +15，承伤 -5%', effects: { maxHp: 15, damageTaken: -0.05 } },
  blackSeal: { name: '黑曜封印', wave: 60, description: '黑化增伤 +15%', effects: { blackIncrease: 0.15 } },
  echoCore: { name: '回响核心', wave: 70, description: '技能伤害 +12%，冷却 -5%', effects: { skillDamage: 0.12, cooldownReduction: 0.05 } },
};
export const CHARMS: Record<CharmId, MilestoneSpec & { group: 'risk' | 'motion' | 'ward' }> = {
  wildfire: { name: '燎原符咒', wave: 25, group: 'risk', description: '全局增伤 +8%，承伤 +5%', effects: { increase: 0.08, damageTaken: 0.05 } },
  stillwater: { name: '止水符咒', wave: 45, group: 'motion', description: '蓝色减速 +25%，普攻速度 -5%', effects: { blueSlow: 0.25, attackSpeed: -0.05 } },
  quickstep: { name: '疾行符咒', wave: 55, group: 'motion', description: '移动速度 +10%', effects: { moveSpeed: 0.1 } },
  echoWard: { name: '回声护符', wave: 60, group: 'ward', description: '冷却 -10%，生命 +8', effects: { cooldownReduction: 0.1, maxHp: 8 } },
  fortune: { name: '丰收符咒', wave: 70, group: 'risk', description: '金币 +25%，承伤 +3%', effects: { coinBonus: 0.25, damageTaken: 0.03 } },
};
export const TALENTS: Record<TalentId, TalentSpec> = {
  redFocus: { name: '赤色专注', description: '红色增伤 +8%', effects: { redIncrease: 0.08 } },
  greenTempo: { name: '翠色节拍', description: '普攻速度 +6%', effects: { attackSpeed: 0.06 } },
  blueControl: { name: '苍蓝控制', description: '蓝色减速 +15%', effects: { blueSlow: 0.15 } },
  coreArmor: { name: '晶核护壁', description: '承伤 -6%', requires: 'redFocus', effects: { damageTaken: -0.06 } },
  skillResonance: { name: '战技共鸣', description: '技能伤害 +10%', requires: 'greenTempo', effects: { skillDamage: 0.1 } },
  salvage: { name: '残片回收', description: '金币 +15%', requires: 'blueControl', effects: { coinBonus: 0.15 } },
  prismHeart: { name: '棱晶之心', description: '生命 +12，移速 +5%', requires: 'coreArmor', effects: { maxHp: 12, moveSpeed: 0.05 } },
  voidDiscipline: { name: '虚空戒律', description: '黑化增伤 +10%，技能冷却 -5%', requires: 'skillResonance', effects: { blackIncrease: 0.1, cooldownReduction: 0.05 } },
};

export const TALENT_RESET_COST = 3;
export const TALENT_MILESTONES = [15, 40, 70] as const;
export interface Build {
  gearLevels: Record<EquipmentId, number>;
  equipment: [EquipmentId | null, EquipmentId | null];
  charms: [CharmId | null, CharmId | null];
  talents: TalentId[];
}

export const newBuild = (): Build => ({
  gearLevels: { rubyLens: 1, verdantRotor: 1, sapphirePrism: 1, ivoryPlating: 1, blackSeal: 1, echoCore: 1 },
  equipment: [null, null], charms: [null, null], talents: [],
});

export const GEAR_MAX_LEVEL = 30;
// Keep colour weights constant so upgrading cannot silently break balanced builds.
const gearCaps: Record<EquipmentId, Modifiers> = {
  rubyLens: { redIncrease: .30 }, verdantRotor: { attackSpeed: .25 }, sapphirePrism: { blueSlow: .50 },
  ivoryPlating: { maxHp: 60, damageTaken: -.15 }, blackSeal: { blackIncrease: .45 },
  echoCore: { skillDamage: .30, cooldownReduction: .15 },
};
export function gearEffects(id: EquipmentId, level: number): Modifiers {
  const effects = { ...EQUIPMENT[id].effects }, caps = gearCaps[id];
  const progress = Math.max(0, Math.min(1, (level - 1) / (GEAR_MAX_LEVEL - 1)));
  for (const key of Object.keys(caps) as EffectKey[]) {
    const start = effects[key]!, precision = key === 'maxHp' ? 1 : 1000;
    effects[key] = Math.round((start + (caps[key]! - start) * progress) * precision) / precision;
  }
  return effects;
}

export function availableTalents(profile: Profile): number {
  const earned = CHAPTER_IDS.reduce((total, id) =>
    total + TALENT_MILESTONES.filter(wave => profile.chapters[id].highestWave >= wave).length, 0);
  return earned - profile.build.talents.length;
}

export function canEquip(profile: Profile, item: BuildItem): boolean {
  if ((item.kind !== 'equipment' && item.kind !== 'charm') || (item.slot !== 0 && item.slot !== 1)) return false;
  if (item.id === null) return true;
  const other = item.slot === 0 ? 1 : 0;
  if (item.kind === 'equipment') {
    return EQUIPMENT_IDS.includes(item.id) && profile.highestWave >= EQUIPMENT[item.id].wave
      && profile.build.equipment[other] !== item.id;
  }
  if (!CHARM_IDS.includes(item.id) || profile.highestWave < CHARMS[item.id].wave) return false;
  const otherCharm = profile.build.charms[other];
  return otherCharm === null || CHARMS[otherCharm].group !== CHARMS[item.id].group;
}

export function equip(profile: Profile, item: BuildItem): boolean {
  if (!canEquip(profile, item)) return false;
  if (item.kind === 'equipment') profile.build.equipment[item.slot] = item.id;
  else profile.build.charms[item.slot] = item.id;
  return true;
}

export function canLearnTalent(profile: Profile, id: TalentId): boolean {
  if (!TALENT_IDS.includes(id) || profile.build.talents.includes(id) || availableTalents(profile) <= 0) return false;
  const prerequisite = TALENTS[id].requires;
  return !prerequisite || profile.build.talents.includes(prerequisite);
}

export function learnTalent(profile: Profile, id: TalentId): boolean {
  if (!canLearnTalent(profile, id)) return false;
  profile.build.talents.push(id);
  return true;
}

export function resetTalents(profile: Profile): boolean {
  if (profile.points < TALENT_RESET_COST || profile.build.talents.length === 0) return false;
  profile.points -= TALENT_RESET_COST;
  profile.build.talents = [];
  return true;
}

export function buildEffects(build: Build): Record<EffectKey, number> & { colorIncrease: RGB; colorWeight: RGB } {
  const totals: Record<EffectKey, number> = {
    increase: 0, redIncrease: 0, redWeight: 0, greenWeight: 0, blueWeight: 0, attackSpeed: 0, skillDamage: 0, damageTaken: 0,
    maxHp: 0, moveSpeed: 0, coinBonus: 0, blueSlow: 0, cooldownReduction: 0, blackIncrease: 0,
  };
  const sources = [
    ...build.equipment.flatMap(id => id ? [{ effects: gearEffects(id, build.gearLevels[id]) }] : []),
    ...build.charms.flatMap(id => id ? [CHARMS[id]] : []),
    ...build.talents.map(id => TALENTS[id]),
  ];
  for (const { effects } of sources) {
    for (const key of Object.keys(effects) as EffectKey[]) totals[key] += effects[key] ?? 0;
  }
  return { ...totals, colorIncrease: rgb(totals.redIncrease), colorWeight: rgb(totals.redWeight, totals.greenWeight, totals.blueWeight) };
}
