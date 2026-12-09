import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS } from '../assets/scripts/core/chapters';
import { GARDEN_LAYOUTS, WAVE_LAYOUTS, bossVolleyOffsets, waveConfig, waveKillQuota } from '../assets/scripts/core/balance';
import { Game } from '../assets/scripts/core/simulation';
import { LegacySaveData, TrialSaveData, clone, freshSave, migrateSave, newRun, validateSave } from '../assets/scripts/core/progression';
import { BACKUP_KEY, SAVE_KEY, SaveRepository, StoragePort } from '../assets/scripts/core/save';

const old: LegacySaveData = { version: 1, profile: { points: 19, attributes: { r: 8, g: 4, b: 6 }, resistanceLevels: { r: 3, g: 1, b: 2, k: 1 },
  skills: { bomb: 2, pulse: 3 }, mainColor: 'b', highestWave: 15, rebirths: 4, clears: 2 },
  checkpoint: { wave: 6, completed: 6, money: 83, attributes: { r: 2, g: 1, b: 3 },
    resistanceLevels: { r: 1, g: 2, b: 0, k: 0 }, skills: { bomb: 1, pulse: 2 } } };
class Memory implements StoragePort {
  values = new Map<string,string>(); writes: string[] = []; failOn: string | null = null;
  get(key:string): string | null { return this.values.get(key) ?? null; }
  set(key:string,value:string):void { this.writes.push(key); if(key===this.failOn) throw Error('full'); this.values.set(key,value); }
}
function at(wave:number): Game {
  const save=freshSave(); save.checkpoint={...newRun(),completed:wave-1,wave:wave-1};
  const game=new Game(save,41); assert.equal(game.resumeCheckpoint(),true); return game;
}
function finish(game:Game):void { game.run.waveKills=game.killQuota;game.advance(1/60); }

test('两章70波合法，15波与十波Boss及旧布局仍在',()=>{
  assert.equal(WAVE_LAYOUTS.length,15);assert.equal(GARDEN_LAYOUTS.length,15);
  for(const chapter of ['corridor','garden'] as const){
    assert.equal(CHAPTERS[chapter].waves,70);
    for(let wave=1;wave<=70;wave++){
      const cfg=waveConfig(wave,chapter);
      assert.ok(cfg.title&&cfg.hp>0&&cfg.count>0);
      assert.equal(Boolean(cfg.boss),wave===15||(wave>=20&&wave%10===0));
      assert.equal(waveKillQuota(wave,chapter,41),cfg.boss?1:Math.max(4,cfg.count+(((Math.imul(41^Math.imul(wave,0x9e3779b1),0x85ebca6b)^
        (Math.imul(41^Math.imul(wave,0x9e3779b1),0x85ebca6b)>>>16))>>>0)%5)-2));
    }
  }
  assert.throws(()=>waveConfig(71));
  assert.notDeepEqual(waveConfig(28).pattern,waveConfig(28,'garden').pattern);
});
test('15波首通自动进16波，70波结算仅一次',()=>{
  const game=at(15);finish(game);
  assert.equal(game.phase,'battle');assert.equal(game.run.wave,16);assert.equal(game.profile.points,5);
  assert.equal(game.profile.chapters.corridor.trialClears,1);
  game.pause();assert.equal(game.rebirth(),15);assert.equal(game.profile.points,20);
  const final=at(70);final.profile.chapters.corridor.trialClears=1;finish(final);
  assert.equal(final.phase,'victory');assert.equal(final.lastReward,85);
  final.advance(1);assert.equal(final.profile.points,85);assert.equal(validateSave(final.getSave()),true);
});
test('v1 v2 v3迁移保留永久成长和检查点',()=>{
  const copy=clone(old), migrated=migrateSave(old)!;
  assert.deepEqual(old,copy);assert.equal(migrated.version,4);assert.equal(migrated.checkpoint!.money,83);
  assert.equal(migrated.profile.chapters.corridor.trialClears,2);
  assert.equal(migrated.profile.chapters.corridor.clears,0);
  assert.deepEqual(migrateSave(migrated),migrated);
  const v2: TrialSaveData={version:2,profile:{...old.profile,selectedChapter:'garden',
    chapters:{corridor:{highestWave:15,clears:2},garden:{highestWave:11,clears:0}},highestWave:15},
    checkpoint:{...newRun('garden'),completed:11,wave:11,money:61}};
  assert.equal(migrateSave(v2)!.checkpoint!.money,61);
  const v3={version:3,profile:migrated.profile,checkpoint:{...newRun(),completed:6,wave:6,money:71}};
  const upgraded=migrateSave(v3)!;assert.equal(upgraded.checkpoint!.money,71);
  assert.equal(upgraded.checkpoint!.seed,null);assert.equal(validateSave(upgraded),true);
});
test('迁移先备份再写主键，失败保持原文',()=>{
  for(const failed of [null,BACKUP_KEY,SAVE_KEY]){
    const storage=new Memory(),raw=JSON.stringify(old);storage.values.set(SAVE_KEY,raw);storage.failOn=failed;
    const loaded=new SaveRepository(storage).load();
    if(failed){assert.equal(loaded.writable,false);assert.equal(storage.values.get(SAVE_KEY),raw);}
    else {assert.equal(loaded.writable,true);assert.deepEqual(storage.writes,[BACKUP_KEY,SAVE_KEY]);
      assert.equal(storage.values.get(BACKUP_KEY),raw);assert.equal(JSON.parse(storage.values.get(SAVE_KEY)!).version,4);}
  }
});
test('旧Boss弹幕角度及后期扩容',()=>{
  assert.equal(bossVolleyOffsets('corridor',15,false).length,5);
  assert.equal(bossVolleyOffsets('garden',15,true).length,15);
  assert.equal(bossVolleyOffsets('corridor',70,false).length,7);
  assert.equal(bossVolleyOffsets('garden',70,true).length,21);
});
