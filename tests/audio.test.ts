import test from 'node:test';
import assert from 'node:assert/strict';
import { NativeAudio, NativeAudioBus, WeChatAudio } from '../assets/scripts/audio/NativeAudioBus';

type Handler = () => void;
class FakeAudio implements NativeAudio {
  src=''; volume=0; loop=false; obeyMuteSwitch=true; plays=0; stops=0; pauses=0; destroyed=false;
  canplay:Handler=()=>{}; played:Handler=()=>{}; paused:Handler=()=>{}; stopped:Handler=()=>{}; ended:Handler=()=>{}; error:(value:unknown)=>void=()=>{};
  constructor(private readonly autoPlay=true){}
  play():void {this.plays++;if(this.autoPlay)this.played();}
  pause():void {this.pauses++;this.paused();}
  stop():void {this.stops++;this.stopped();}
  destroy():void {this.destroyed=true;}
  onCanplay(cb:Handler):void{this.canplay=cb;}
  onPlay(cb:Handler):void{this.played=cb;}
  onPause(cb:Handler):void{this.paused=cb;}
  onStop(cb:Handler):void{this.stopped=cb;}
  onEnded(cb:Handler):void{this.ended=cb;}
  onError(cb:(value:unknown)=>void):void{this.error=cb;}
}
class FakeWx implements WeChatAudio {
  voices:FakeAudio[]=[]; interruptedBegin?:Handler;interruptedEnd?:Handler;
  constructor(private readonly autoPlay=true){}
  createInnerAudioContext():FakeAudio{const voice=new FakeAudio(this.autoPlay);this.voices.push(voice);return voice;}
  onAudioInterruptionBegin(cb:Handler):void{this.interruptedBegin=cb;}
  offAudioInterruptionBegin(cb:Handler):void{if(this.interruptedBegin===cb)this.interruptedBegin=undefined;}
  onAudioInterruptionEnd(cb:Handler):void{this.interruptedEnd=cb;}
  offAudioInterruptionEnd(cb:Handler):void{if(this.interruptedEnd===cb)this.interruptedEnd=undefined;}
}
function bus(autoPlay=true) {
  const api=new FakeWx(autoPlay),events:{file:string;state:string}[]=[];
  const mixer=new NativeAudioBus(api,(file,state)=>events.push({file,state}));
  for(const file of ['music','shot','hit','player-hit','skill-bomb','skill-pulse','wave-start','wave-clear','ui','rebirth','death','victory'])mixer.setSource(file,`wxfile:///${file}.wav`);
  return {api,events,mixer};
}

test('微信BGM等待首次用户点击，并在canplay前同步请求播放',()=>{
  const {api,mixer}=bus();const music=api.voices[0];
  mixer.configure(1,1);assert.equal(music.plays,0);
  mixer.unlock();assert.equal(music.src,'wxfile:///music.wav');assert.equal(music.plays,1);
  assert.equal(mixer.musicPlaying,true);music.canplay();assert.equal(music.plays,1);
});

test('音效预加载后原生播放，不在播放音效前 stop→play',()=>{
  const {api,events,mixer}=bus();mixer.unlock();
  assert.equal(mixer.play('shot',0.38),true);assert.equal(mixer.play('shot',0.38),true);
  const shots=api.voices.filter(voice=>voice.src==='wxfile:///shot.wav');
  assert.equal(shots.length,2);assert.ok(shots.every(voice=>voice.plays===1&&voice.stops===0));
  assert.equal(shots[0].volume,0.38);assert.equal(events.filter(event=>event.file==='shot'&&event.state==='playing').length,2);
});

test('技能音效独立保留通道，不会被普攻或多次命中抢占',()=>{
  const {api,mixer}=bus();mixer.unlock();
  mixer.play('shot',0.38);mixer.play('hit',0.45);mixer.play('skill-bomb',0.7,true);mixer.play('skill-pulse',0.65,true);
  const bomb=api.voices.find(voice=>voice.src==='wxfile:///skill-bomb.wav');
  const pulse=api.voices.find(voice=>voice.src==='wxfile:///skill-pulse.wav');
  assert.ok(bomb&&pulse);assert.notEqual(bomb,pulse);assert.equal(bomb.plays,1);assert.equal(pulse.plays,1);
});

test('静音设置、后台暂停及系统音频中断能够恢复',()=>{
  const {api,mixer}=bus();mixer.configure(0,0);mixer.unlock();
  assert.equal(mixer.play('shot',1),false);assert.equal(api.voices[0].plays,0);
  mixer.configure(0.7,0.8);assert.equal(api.voices[0].plays,1);assert.ok(Math.abs(api.voices[0].volume-0.224)<1e-9);
  mixer.pause();assert.equal(mixer.musicPlaying,false);const before=api.voices.reduce((sum,voice)=>sum+voice.plays,0);
  assert.equal(mixer.play('shot',1),false);mixer.resume();assert.equal(api.voices[0].plays,before?2:1);
  api.interruptedBegin?.();const paused=api.voices[0].pauses;mixer.unlock();assert.equal(api.voices[0].plays,2);
  api.interruptedEnd?.();assert.equal(api.voices[0].plays,3);assert.ok(paused>0);
});

test('无播放回调会报告超时，异常通道不阻塞后续音效',()=>{
  const {api,events,mixer}=bus(false);mixer.unlock();mixer.play('shot',0.38);for(let frame=0;frame<360;frame++)mixer.tick(1/60);
  assert.ok(events.some(event=>event.file==='shot'&&event.state==='error'));
  assert.equal(mixer.play('shot',0.38),true);
});

test('析构释放固定播放器池及全局打断监听',()=>{
  const {api,mixer}=bus();const voices=[...api.voices];mixer.destroy();mixer.destroy();
  assert.ok(voices.every(voice=>voice.destroyed));assert.equal(api.interruptedBegin,undefined);assert.equal(api.interruptedEnd,undefined);
});
