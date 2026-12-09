import { _decorator, assetManager, AudioClip, AudioSource, Component, Node, resources } from 'cc';
import { AudioCue } from '../core/simulation';
import { NativeAudioBus, WeChatAudio } from './NativeAudioBus';

const { ccclass } = _decorator;
type Sound = { file: string; volume: number; cooldown: number; priority?: boolean };
const SOUNDS: Record<AudioCue, Sound> = {
  playerShot: { file: 'shot', volume: 0.38, cooldown: 0.1 },
  enemyShot: { file: 'shot', volume: 0.16, cooldown: 0.28 },
  hit: { file: 'hit', volume: 0.45, cooldown: 0.075 },
  playerHit: { file: 'player-hit', volume: 0.65, cooldown: 0.18, priority: true },
  skillBomb: { file: 'skill-bomb', volume: 0.7, cooldown: 0.12, priority: true },
  skillPulse: { file: 'skill-pulse', volume: 0.65, cooldown: 0.12, priority: true },
  waveStart: { file: 'wave-start', volume: 0.45, cooldown: 0 },
  waveClear: { file: 'wave-clear', volume: 0.55, cooldown: 0 },
  purchase: { file: 'ui', volume: 0.42, cooldown: 0.05, priority: true },
  rebirth: { file: 'rebirth', volume: 0.65, cooldown: 0 },
  death: { file: 'death', volume: 0.65, cooldown: 0 },
  victory: { file: 'victory', volume: 0.65, cooldown: 0 },
};
// Creator 3.8's mini-game transform turns array spread of a Set into concat(Set).
// Array.from keeps the exported file list as an actual array.
const FILES = ['music'].concat(Array.from(new Set(Object.values(SOUNDS).map(sound => sound.file))));
type WeChatApi = WeChatAudio & {
  setInnerAudioOption?(options: { obeyMuteSwitch: boolean; mixWithOther: boolean; fail: (error: unknown) => void }): void;
};

@ccclass('FourColorAudio')
export class FourColorAudio extends Component {
  private musicVolume = 1;
  private effectsVolume = 1;
  private clips = new Map<string, AudioClip>();
  private failures = new Map<string, string>();
  private music!: AudioSource;
  private effects!: AudioSource;
  private nativeBus: NativeAudioBus | null = null;
  private wxAudio: WeChatApi | null = null;
  private musicUnlocked = false;
  private unlocked = false;
  private background = false;
  private destroyed = false;
  private elapsed = 0;
  private lastPlayed = new Map<AudioCue, number>();

  get statusText(): string {
    if (this.failures.size) {
      const [file, detail] = this.failures.entries().next().value as [string, string];
      return `音频异常 ${file}：${detail}`.slice(0, 140);
    }
    if (this.clips.size < FILES.length && this.urlsLoaded < FILES.length) return `音频资源加载中 ${this.clips.size + this.urlsLoaded}/${FILES.length}`;
    if (this.nativeBus) {
      if (!this.unlocked) return `音频资源已就绪（${FILES.length} 个）；首次点击后启动音乐`;
      if (this.nativeBus.error) return `音频播放异常：${this.nativeBus.error}`.slice(0, 140);
      if (this.musicVolume > 0 && !this.nativeBus.musicPlaying) return '音效已启用；音乐正在启动，请在系统设置检查媒体音量';
      return `音频正常 · 音乐${this.musicVolume > 0 ? '开启' : '已关闭'} · ${this.nativeBus.playCount} 次实际播放`;
    }
    if (!this.unlocked) return '音频资源已就绪；点击游戏后启动音乐';
    return `音频已激活 · ${this.music.playing ? '音乐播放中' : '音乐已暂停'} · ${this.nativePlays} 次音效`;
  }

  private urlsLoaded = 0;
  private nativePlays = 0;

  configure(music: number, effects: number): void {
    this.musicVolume = music; this.effectsVolume = effects;
    if (this.music) this.music.volume = 0.18 * music;
    if (this.effectsVolume === 0) this.effects?.stop();
    if (this.nativeBus) this.nativeBus.configure(music, effects);
    else if (this.musicVolume === 0) this.music?.pause();
    else this.startDesktopMusic();
  }

  onLoad(): void {
    const musicNode = new Node('MusicSource'); this.node.addChild(musicNode);
    const effectsNode = new Node('EffectsSource'); this.node.addChild(effectsNode);
    this.music = musicNode.addComponent(AudioSource);
    this.music.loop = true; this.music.volume = 0.18;
    this.effects = effectsNode.addComponent(AudioSource); this.effects.volume = 1;
    const api = (globalThis as unknown as { wx?: WeChatApi }).wx;
    if (api && typeof api.createInnerAudioContext === 'function') {
      this.wxAudio = api;
      this.nativeBus = new NativeAudioBus(api, (file, state, error) => {
        if (state === 'error') {
          const message = error instanceof Error ? error.message : String(error);
          this.failures.set(file, message);
          console.error(`[FourColorAudio] ${file} playback failed`, error);
        } else {
          this.failures.delete(file);
          this.nativePlays++;
        }
      });
      api.setInnerAudioOption?.({ obeyMuteSwitch: false, mixWithOther: true,
        fail: error => { console.info('[FourColorAudio] optional audio mode unavailable; playback will continue', error); } });
      // Load only the lightweight resource manifest; loading every AudioClip on
      // WeChat also allocates one decoder/player per file before our shared mixer.
      assetManager.loadBundle('resources', (error, bundle) => {
        if (this.destroyed) return;
        if (error || !bundle) {
          this.failures.set('resources', error?.message ?? '音频资源分包无法加载');
          console.error('[FourColorAudio] resources subpackage failed', error);
          return;
        }
        for (const file of FILES) {
          const info = bundle.getInfoWithPath(`audio/${file}`, AudioClip);
          if (!info) {
            const detail = '资源清单中未找到 WAV 文件'; this.failures.set(file, detail);
            console.error(`[FourColorAudio] audio/${file} metadata missing`); continue;
          }
          // These authored source files are all PCM WAV. Resolve their native
          // URL through Creator so MD5 names and the resources subpackage stay intact.
          const url = assetManager.utils.getUrlWithUuid(info.uuid, { isNative: true, nativeExt: '.wav' });
          if (!url) {
            this.failures.set(file, '无法解析小游戏资源路径');
            console.error(`[FourColorAudio] audio/${file} URL missing`, info); continue;
          }
          this.urlsLoaded++;
          this.nativeBus?.setSource(file, url);
        }
        if (this.urlsLoaded === FILES.length) console.info(`[FourColorAudio] ${this.urlsLoaded} packaged audio files ready`);
      });
      return;
    }
    for (const file of FILES) {
      resources.load(`audio/${file}`, AudioClip, (error, clip) => {
        if (this.destroyed) return;
        if (error || !clip) {
          this.failures.set(file, error?.message ?? '资源加载失败');
          console.error(`[FourColorAudio] load audio/${file} failed`, error); return;
        }
        this.clips.set(file, clip);
        if (file === 'music') this.startDesktopMusic();
      });
    }
  }

  update(dt: number): void {
    const step = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += step;
    this.nativeBus?.tick(step);
  }
  unlock(): void {
    this.unlocked = true;
    if (this.nativeBus) this.nativeBus.unlock();
    else this.startDesktopMusic();
  }
  playCues(cues: AudioCue[]): void {
    if (!this.unlocked || this.background || this.effectsVolume === 0) return;
    for (const cue of cues) {
      const spec = SOUNDS[cue], previous = this.lastPlayed.get(cue) ?? -Infinity;
      if (this.elapsed - previous < spec.cooldown) continue;
      if (this.nativeBus) {
        if (!this.nativeBus.play(spec.file, spec.volume, spec.priority)) continue;
      } else {
        const clip = this.clips.get(spec.file);
        if (!clip) continue;
        this.effects.playOneShot(clip, spec.volume * this.effectsVolume);
        this.nativePlays++;
      }
      this.lastPlayed.set(cue, this.elapsed);
    }
  }
  pauseForBackground(): void {
    this.background = true;
    if (this.nativeBus) this.nativeBus.pause();
    else if (this.music?.playing) this.music.pause();
    this.effects?.stop();
  }
  resumeAfterBackground(): void {
    this.background = false;
    if (this.nativeBus) this.nativeBus.resume(); else this.startDesktopMusic();
  }
  private startDesktopMusic(): void {
    if (!this.music || !this.unlocked || this.background || this.musicVolume === 0 || !this.isValid) return;
    const clip = this.clips.get('music');
    if (!clip || this.music.playing) return;
    this.music.clip = clip; this.music.play(); this.musicUnlocked = true;
  }
  onDestroy(): void {
    this.destroyed = true;
    this.nativeBus?.destroy(); this.nativeBus = null;
    this.music?.stop(); this.effects?.stop(); this.clips.clear(); this.failures.clear(); this.lastPlayed.clear();
  }
}
