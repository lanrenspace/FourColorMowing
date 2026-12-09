import { writeFileSync } from 'node:fs';
import { Game } from '../assets/scripts/core/simulation';
import { freshSave } from '../assets/scripts/core/progression';
const results: object[]=[];
for(const main of ['r','g','b','balanced'] as const)for(const tier of [0,5,20,100])for(const seed of [41,123,73419]){
  const save=freshSave();save.profile.mainColor=main==='balanced'?'r':main;
  if(main==='balanced'){for(const color of ['r','g','b'] as const)save.profile.attributes[color]=tier;}
  else save.profile.attributes[main]=tier;
  const game=new Game(save,seed);game.startRun();let last=0;
  for(let frame=0;frame<60*900&&game.phase==='battle'&&game.run.completed<15;frame++){
    if(game.run.completed!==last){last=game.run.completed;if(game.run.money>=8&&game.openShop()){
      for(let slot=0;slot<3;slot++)game.buy(slot);game.closeShop();}}
    const nearest=game.enemies.reduce((best,e)=>Math.min(best,Math.hypot(e.x-game.player.x,e.y-game.player.y)),Infinity);
    game.setMovement(nearest>310?0:Math.cos(game.totalSeconds*1.2)*0.65,nearest>310?0:Math.sin(game.totalSeconds*1.2)*0.65);
    game.cast('bomb');game.cast('pulse');game.advance(1/60);
  }
  results.push({main,tier,seed,phase:game.phase,highestWave:game.profile.highestWave,seconds:Math.round(game.totalSeconds)});
}
writeFileSync('docs/design/balance-baseline.json',JSON.stringify({note:'新连续波次与随机商店的自动策略诊断；不代表真机难度验收。',results},null,2));
console.table(results);
