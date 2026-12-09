import { Game } from '../assets/scripts/core/simulation';
import { freshSave, newRun } from '../assets/scripts/core/progression';
import { RULES } from '../assets/scripts/core/balance';
export function simulateWave(wave:number,permanentRed=0,moving=false,seed=123):{cleared:boolean;seconds:number;hp:number}{
  const save=freshSave();save.profile.attributes.r=permanentRed;
  save.checkpoint={...newRun(),completed:wave-1,wave:wave-1};
  const game=new Game(save,seed);game.resumeCheckpoint();
  for(let i=0;i<60*120&&game.phase==='battle'&&game.run.completed<wave;i++){
    if(moving){const near=game.enemies.some(e=>Math.hypot(e.x-game.player.x,e.y-game.player.y)<310);
      game.setMovement(near?Math.cos(i/60*1.2)*0.45:0,near?Math.sin(i/60*1.2)*0.45:0);}
    game.advance(RULES.fixedStep);
  }
  return {cleared:game.run.completed>=wave,seconds:Number(game.totalSeconds.toFixed(2)),hp:Number(game.player.hp.toFixed(1))};
}
if(process.argv[1]?.endsWith('balance.ts')){
  const results=[];for(const wave of [1,3,5,6,7,8,10,15])for(const points of [0,5,20])results.push({wave,points,...simulateWave(wave,points,true)});
  console.table(results);
}
