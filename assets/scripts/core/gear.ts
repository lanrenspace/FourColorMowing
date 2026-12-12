import { EQUIPMENT, EQUIPMENT_IDS, EquipmentId, GEAR_MAX_LEVEL, gearEffects } from './builds';
import type { ChapterId } from './chapters';
import type { Profile } from './progression';

export { GEAR_MAX_LEVEL };

export function gearLevel(profile: Profile, id: EquipmentId): number {
  return profile.build.gearLevels[id];
}

export function gearStars(profile: Profile, id: EquipmentId): number {
  return Math.floor(gearLevel(profile, id) / 10);
}

export function gearCost(level: number): { shards: number; essence: number } {
  if (level >= GEAR_MAX_LEVEL) return { shards: 0, essence: 0 };
  return { shards: 8 + level * 4, essence: (level + 1) % 10 === 0 ? 3 * (level + 1) / 10 : 0 };
}

export function enhanceGear(profile: Profile, id: EquipmentId): boolean {
  if (!EQUIPMENT_IDS.includes(id) || profile.highestWave < EQUIPMENT[id].wave) return false;
  const level = gearLevel(profile, id);
  if (level >= GEAR_MAX_LEVEL) return false;
  const { shards, essence } = gearCost(level);
  if (profile.gearShards < shards || profile.gearEssence < essence) return false;
  profile.gearShards -= shards;
  profile.gearEssence -= essence;
  profile.build.gearLevels[id]++;
  return true;
}

/** Call once on wave completion, before recording the new chapter high-water mark. */
export function grantGearRewards(profile: Profile, chapter: ChapterId, wave: number, isBoss: boolean) {
  const firstBoss = isBoss && wave > profile.chapters[chapter].highestWave;
  const shards = isBoss ? 0 : 3 + Math.floor(Math.random() * 4);
  const essence = isBoss ? 1 + Math.floor(Math.random() * 3) + (firstBoss ? 5 : 0) : 0;
  profile.gearShards = Math.min(Number.MAX_SAFE_INTEGER, profile.gearShards + shards);
  profile.gearEssence = Math.min(Number.MAX_SAFE_INTEGER, profile.gearEssence + essence);
  return { shards, essence };
}

export function gearDescription(id: EquipmentId, level: number): string {
  const e = gearEffects(id, level);
  const pct = (n: number) => `${Math.round(n * 1000) / 10}%`;
  switch (id) {
    case 'rubyLens': return `红色属性 +1 · 红色增伤 +${pct(e.redIncrease!)}`;
    case 'verdantRotor': return `绿色属性 +1 · 普攻速度 +${pct(e.attackSpeed!)}`;
    case 'sapphirePrism': return `蓝色属性 +1 · 蓝色减速 +${pct(e.blueSlow!)}`;
    case 'ivoryPlating': return `生命 +${e.maxHp}，承伤 ${pct(e.damageTaken!)}`;
    case 'blackSeal': return `黑化增伤 +${pct(e.blackIncrease!)}`;
    case 'echoCore': return `技能伤害 +${pct(e.skillDamage!)}，冷却 -${pct(e.cooldownReduction!)}`;
  }
}
