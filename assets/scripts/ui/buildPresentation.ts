import { BuildItem, BuildSlot, CHARMS, CharmId, EQUIPMENT, EquipmentId, buildEffects, canEquip } from '../core/builds';
import type { Profile } from '../core/progression';

export type LoadoutKind = 'equipment' | 'charm';
export const CHARM_GROUPS = { risk: '风险', motion: '机动', ward: '防护' } as const;
export function loadoutCard(profile: Profile, item: BuildItem, sessionLocked: boolean) {
  const spec = item.kind === 'equipment' ? item.id && EQUIPMENT[item.id] : item.id && CHARMS[item.id];
  if (!spec || !item.id) throw new Error('A loadout card must have an item id');
  const slots = item.kind === 'equipment' ? profile.build.equipment : profile.build.charms;
  const equippedSlot = slots.indexOf(item.id as never);
  const active = equippedSlot === item.slot, unlocked = profile.highestWave >= spec.wave;
  const conflict = item.kind === 'charm' && equippedSlot < 0 && !active && unlocked && !canEquip(profile,item);
  const enabled = !sessionLocked && unlocked && (active || canEquip(profile,item));
  const reason = sessionLocked ? '远征中锁定' : !unlocked ? `第${spec.wave}波解锁` : active ? '点击卸下'
    : equippedSlot >= 0 ? `已在槽${equippedSlot+1}` : conflict ? '同组互斥' : `装入槽${item.slot+1}`;
  return { spec, active, unlocked, equippedSlot, conflict, enabled, reason,
    action: active ? { ...item, id: null } as BuildItem : item };
}
export function loadoutItem(kind: LoadoutKind, slot: BuildSlot, id: EquipmentId | CharmId): BuildItem {
  return kind === 'equipment' ? {kind,slot,id:id as EquipmentId} : {kind,slot,id:id as CharmId};
}
/** Equipment + charms only: includes all drawbacks, not talents or a fake sample build. */
export function loadoutEffectLines(profile: Profile): string[] {
  const e = buildEffects({...profile.build,talents:[]});
  const names: [keyof typeof e, string, boolean][] = [
    ['redWeight','红色属性',false],['greenWeight','绿色属性',false],['blueWeight','蓝色属性',false],
    ['redIncrease','红色增伤',true],['increase','全局增伤',true],['attackSpeed','普攻速度',true],
    ['skillDamage','技能伤害',true],['blueSlow','蓝色降攻速强度',true],['blackIncrease','黑化增伤',true],
    ['damageTaken','承伤',true],['maxHp','生命',false],['moveSpeed','移动速度',true],
    ['cooldownReduction','冷却缩减',true],['coinBonus','金币',true],
  ];
  const parts = names.flatMap(([key,label,percent])=>{
    const value=e[key]; if(typeof value!=='number'||Math.abs(value)<1e-8)return [];
    return [`${label}${value>0?'+':''}${Math.round(value*(percent?100:1))}${percent?'%':''}`];
  });
  if(!parts.length)return ['当前生效：暂无装备 / 符咒加成'];
  const lines=['当前生效：'];
  for(const part of parts){
    const last=lines.length-1,join=lines[last].endsWith('：')?'':'  |  ';
    if((lines[last]+join+part).length>59)lines.push(part);else lines[last]+=join+part;
  }
  return lines;
}
