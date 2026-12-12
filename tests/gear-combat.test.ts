import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { Game } from '../assets/scripts/core/simulation';
import { freshSave } from '../assets/scripts/core/progression';
import { EQUIPMENT_IDS, EquipmentId } from '../assets/scripts/core/builds';
import { BLACK_RATIO, noBonuses } from '../assets/scripts/core/color';
const [r,g,b,w,k,c] = EQUIPMENT_IDS;
function make(a:EquipmentId,z:EquipmentId,level=10){
  const save=freshSave(),p=save.profile;p.highestWave=70;
  p.build.equipment=[a,z];p.build.gearLevels[a]=p.build.gearLevels[z]=level;
  const game=new Game(save,15);game.startRun();game.autoAttack=false;
  game.run.skills.bomb=game.run.skills.pulse=1;
  const [e,n]=game.enemies;
  for(const enemy of [e,n]){enemy.x=game.player.x+60;enemy.y=game.player.y;enemy.hp=enemy.maxHp=100000;enemy.entering=false;enemy.attackClock=300;}
  const hit=(count=1)=>{
    for(let i=0;i<count;i++){
      game['fire'](game.player,e,true,10,BLACK_RATIO,600,noBonuses(),300);
      game['updateProjectiles'](.1);
    }
  };
  const shoot=(count=8)=>{for(let i=0;i<count;i++)game['rotorShot'](e);};
  const pop=()=>{game.gearShield=1;game['hitPlayer'](4,BLACK_RATIO,noBonuses());};
  const dark=()=>Object.defineProperty(game,'ratio',{get:()=>BLACK_RATIO});
  n.y+=45;
  return {game,e,n,hit,shoot,pop,dark};
}
test('赤曜五组一星共鸣',()=>{
  const a=make(r,g);a.hit(3);assert(a.n.hp<a.n.maxHp);
  const t=make(r,b);t.hit(2);assert(t.n.hp<t.n.maxHp);
  const u=make(r,w);u.pop();assert(u.n.hp<u.n.maxHp);
  const v=make(r,k);v.hit(5);assert.equal(v.n.marks,2);
  const q=make(r,c);q.game.cast('bomb');const hp=q.e.hp;for(let i=0;i<3;i++)q.game.advance(.1);assert(q.e.hp<hp);
});
test('翠速与蓝白黑回四组一星共鸣',()=>{
  const a=make(g,b);a.shoot();for(let i=0;i<3;i++)a.game.advance(.1);assert(a.n.slow.amount>0);
  const t=make(g,w);t.shoot();assert(t.game.gearShield>0);
  const u=make(g,k);u.dark();u.shoot(5);assert.equal(u.game.gearOverdrive,2);
  const v=make(g,c);v.game.cooldowns.bomb=1;v.shoot();assert.equal(v.game.cooldowns.bomb,.4);
});
test('蓝白黑回六组一星共鸣',()=>{
  const a=make(b,w);a.pop();assert(a.e.frozen);
  const t=make(b,k);t.e.slow.amount=.2;t.hit(3);assert.equal(t.e.marks,3);
  const u=make(b,c);u.game.cast('pulse');assert(u.e.frozen);
  const v=make(w,k);v.dark();v.pop();assert.equal(v.e.marks,2);
  const q=make(w,c);q.game.cast('pulse');assert(q.game.gearShield>0);
  const d=make(k,c);d.e.marks=2;d.game.cast('pulse');assert.equal(d.e.marks,0);
});
test('持续普攻超频结束后可再次叠满',()=>{
  const a=make(g,b,30);a.shoot(5);assert.equal(a.game.gearOverdrive,3);
  a.game['gearTick'](3);a.shoot(5);assert.equal(a.game.gearOverdrive,3);
});
