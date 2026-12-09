import { writeFileSync } from 'node:fs';
import { Game } from '../assets/scripts/core/simulation';
import { freshSave, validateSave } from '../assets/scripts/core/progression';
const results:object[]=[];
for(const chapter of ['corridor','garden'] as const)for(const attributes of [{r:250,g:80,b:80},{r:1000,g:0,b:0},{r:2000,g:500,b:500}])for(const seed of [41,123,73419]){
  const save=freshSave();if(chapter==='garden'){save.profile.chapters.corridor={highestWave:15,trialClears:1,clears:0};save.profile.highestWave=15;}
  save.profile.selectedChapter=chapter;save.profile.attributes={...attributes};
  save.profile.resistanceLevels={r:14,g:14,b:14,k:0};save.profile.skills={bomb:10,pulse:10};
  const game=new Game(save,seed);game.startRun();let last=0,maxEnemies=0,maxProjectiles=0;
  for(let frame=0;frame<60*1800&&game.phase==='battle';frame++){
    if(game.run.completed!==last){last=game.run.completed;if(!validateSave(game.getSave()))throw Error('Invalid checkpoint');
      if(game.openShop()){for(let slot=0;slot<3;slot++)game.buy(slot);game.closeShop();}}
    const nearest=game.enemies.reduce((d,e)=>Math.min(d,Math.hypot(e.x-game.player.x,e.y-game.player.y)),Infinity);
    game.setMovement(nearest>310?0:Math.cos(game.totalSeconds*1.2)*0.65,nearest>310?0:Math.sin(game.totalSeconds*1.2)*0.65);
    game.cast('bomb');game.cast('pulse');game.advance(1/60);
    maxEnemies=Math.max(maxEnemies,game.enemies.length);maxProjectiles=Math.max(maxProjectiles,game.projectiles.length);
  }
  results.push({chapter,attributes,seed,phase:game.phase,highestWave:game.profile.chapters[chapter].highestWave,
    seconds:Math.round(game.totalSeconds),maxEnemies,maxProjectiles});
}
writeFileSync('docs/design/v07-expedition-baseline.json',JSON.stringify({note:'连续波次随机商店自动策略诊断，不证明人类难度或手机性能。',results},null,2));
console.table(results);
