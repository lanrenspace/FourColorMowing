import test from 'node:test';
import assert from 'node:assert/strict';
import { EQUIPMENT, EQUIPMENT_IDS, buildEffects, gearEffects } from '../assets/scripts/core/builds';
import { gearLevel, gearStars, enhanceGear, gearCost, gearDescription, grantGearRewards } from '../assets/scripts/core/gear';
import { clone, freshSave, newRun, validateSave, migrateSave } from '../assets/scripts/core/progression';
import { SAVE_KEY, BACKUP_KEY, SaveRepository } from '../assets/scripts/core/save';

function mature() {
  const save = freshSave(), p = save.profile;
  p.highestWave = p.chapters.corridor.highestWave = 70;
  p.clears = p.chapters.corridor.clears = p.chapters.corridor.trialClears = 1;
  return save;
}

test('装备强化拒绝未解锁、材料不足和满级；不要求穿戴，突破单次原子扣费', () => {
  const p = freshSave().profile, id = 'echoCore';
  p.gearShards = 5000; p.gearEssence = 50;
  const initial = clone(p);
  assert.equal(enhanceGear(p, id), false); assert.deepEqual(p, initial);
  p.highestWave = 70;
  for (let level = 1; level < 30; level++) {
    const shards = 8 + 4 * level, essence = level === 9 ? 3 : level === 19 ? 6 : level === 29 ? 9 : 0;
    assert.deepEqual(gearCost(level), { shards, essence });
    p.gearShards = shards - 1; p.gearEssence = essence;
    let before = clone(p);
    assert.equal(enhanceGear(p, id), false); assert.deepEqual(p, before);
    p.gearShards++;
    if (essence) {
      p.gearEssence--; before = clone(p);
      assert.equal(enhanceGear(p, id), false); assert.deepEqual(p, before);
      p.gearEssence++;
    }
    assert.equal(enhanceGear(p, id), true);
    assert.equal(p.gearShards + p.gearEssence, 0);
    assert.equal(gearLevel(p, id), level + 1);
    assert.equal(gearStars(p, id), Math.floor((level + 1) / 10));
  }
  p.gearShards = 500; p.gearEssence = 50;
  const capped = clone(p);
  assert.equal(enhanceGear(p, id), false); assert.deepEqual(p, capped);
  assert.equal(gearLevel(p, 'rubyLens'), 1);
});

test('六件装备保留初值，逐级提高实际属性，卸下只移除加成', () => {
  const {profile:p} = mature();
  for (const id of EQUIPMENT_IDS) {
    assert.deepEqual(gearEffects(id, 1), EQUIPMENT[id].effects);
    assert.equal(gearDescription(id, 1), EQUIPMENT[id].description);
    p.build.equipment[0] = id;
    for (let level = 2; level <= 30; level++) {
      p.build.gearLevels[id] = level;
      const totals = buildEffects(p.build);
      assert.notEqual(gearDescription(id, level), gearDescription(id, level-1));
      for (const [key,value] of Object.entries(gearEffects(id, level))) {
        assert.equal(totals[key as keyof typeof totals], value);
      }
    }
  }
  p.build.equipment = ['rubyLens','verdantRotor'];
  assert.equal(buildEffects(p.build).colorIncrease.r,.3);
  assert.equal(buildEffects(p.build).attackSpeed,.25);
  assert.deepEqual(buildEffects(p.build).colorWeight,{r:1,g:1,b:0});
  p.build.equipment = ['sapphirePrism','blackSeal'];
  assert.equal(buildEffects(p.build).blueSlow,.5);
  assert.equal(buildEffects(p.build).blackIncrease,.45);
  p.build.equipment = ['ivoryPlating','echoCore'];
  const totals = buildEffects(p.build);
  assert.equal(totals.maxHp,60); assert.equal(totals.damageTaken,-.15);
  assert.equal(totals.skillDamage,.3); assert.equal(totals.cooldownReduction,.15);
  p.build.equipment[0] = null;
  assert.equal(buildEffects(p.build).maxHp,0); assert.equal(gearLevel(p,'ivoryPlating'),30);
});

test('普通波碎片、Boss 精华与章节独立的首次奖励', () => {
  const p = freshSave().profile;
  const first = grantGearRewards(p,'corridor',15,true);
  assert.ok(first.essence >= 6 && first.essence <= 8);
  p.chapters.corridor.highestWave = 15;
  const repeat = grantGearRewards(p,'corridor',15,true);
  assert.ok(repeat.essence >= 1 && repeat.essence <= 3);
  const garden = grantGearRewards(p,'garden',15,true);
  assert.ok(garden.essence >= 6 && garden.essence <= 8);
  const ordinary = grantGearRewards(p,'corridor',16,false);
  assert.ok(ordinary.shards >= 3 && ordinary.shards <= 6);
  assert.equal(p.gearShards, ordinary.shards);
  assert.equal(p.gearEssence,first.essence + repeat.essence + garden.essence);
});

test('旧版 v3/v4 装备与检查点无损迁移；写回前保留原档，免死标志可恢复', () => {
  const save = mature(); save.checkpoint = newRun(); save.checkpoint.money = 73;
  save.profile.build.equipment[0] = 'ivoryPlating';
  const raw = JSON.stringify(save, (key,v) => ['gearShards','gearEssence','gearLevels'].includes(key) ? undefined : v);
  for (const version of [3,4]) {
    const old = {...JSON.parse(raw), version};
    assert.deepEqual(migrateSave(old),save); assert.equal(old.profile.gearShards,undefined);
  }
  const store = new Map([[SAVE_KEY,raw]]);
  const repo = new SaveRepository({get:key=>store.get(key)??null,set:(key,value)=>store.set(key,value)});
  const loaded = repo.load(); assert.equal(loaded.writable,true); assert.deepEqual(loaded.data,save);
  save.checkpoint.gearRevived = true; save.profile.build.gearLevels.ivoryPlating = 30;
  save.profile.gearShards = 70; save.profile.gearEssence = 10;
  repo.save(save); assert.equal(store.get(BACKUP_KEY),raw); assert.deepEqual(repo.load().data,save);
});

test('拒绝越界、篡改、负数、非整数、未解锁升级及免死标志错误', () => {
  for (const n of [-1,0,1.5,31,NaN]) {
    const s = mature(); s.profile.build.gearLevels.echoCore = n;
    assert.equal(validateSave(s),false); assert.equal(migrateSave(s),null);
  }
  const s = freshSave(); s.profile.build.gearLevels.echoCore = 2;
  assert.equal(validateSave(s),false);
  const valid = mature(); valid.checkpoint = newRun();
  for (const key of ['gearShards','gearEssence'] as const) {
    for (const n of [-1,0.5,Number.MAX_SAFE_INTEGER+1]) {
      const bad = clone(valid); bad.profile[key] = n;
      assert.equal(validateSave(bad),false); assert.equal(migrateSave(bad),null);
    }
  }
  assert.equal(migrateSave({...valid,checkpoint:{...valid.checkpoint,gearRevived:1}}),null);
  assert.equal(migrateSave({...valid,profile:{...valid.profile,gearEssence:undefined}}),null);
});
