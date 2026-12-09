/** Small event-driven WeChat mixer. Does not load a second set of Cocos AudioClips. */
export interface NativeAudio {
  src: string; volume: number; loop: boolean; obeyMuteSwitch: boolean;
  play(): void; pause(): void; stop(): void; destroy(): void;
  onCanplay(callback: () => void): void;
  onPlay(callback: () => void): void;
  onPause(callback: () => void): void;
  onStop(callback: () => void): void;
  onEnded(callback: () => void): void;
  onError(callback: (error: unknown) => void): void;
}
export interface WeChatAudio {
  createInnerAudioContext(): NativeAudio;
  setInnerAudioOption?(options: { obeyMuteSwitch: boolean; mixWithOther: boolean; fail: (error: unknown) => void }): void;
  onAudioInterruptionBegin?(callback: () => void): void;
  offAudioInterruptionBegin?(callback: () => void): void;
  onAudioInterruptionEnd?(callback: () => void): void;
  offAudioInterruptionEnd?(callback: () => void): void;
}
type Voice = {
  audio: NativeAudio; file: string; ready: boolean; pending: boolean; starting: boolean;
  playing: boolean; failed: boolean; requestedAt: number; gain: number;
};
const MUSIC_GAIN = 0.32;
const level = (value: number): number => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1;

export class NativeAudioBus {
  private urls = new Map<string, string>();
  private music: Voice;
  private effects: Voice[] = [];
  private musicVolume = 1;
  private effectsVolume = 1;
  private unlocked = false;
  private background = false;
  private interrupted = false;
  private destroyed = false;
  private clock = 0;
  private plays = 0;
  private lastError = '';
  private readonly interrupt = (): void => { this.interrupted = true; this.silence(); };
  private readonly recover = (): void => { this.interrupted = false; this.startMusic(); };

  constructor(private readonly api: WeChatAudio, private readonly report: (file: string, state: 'playing' | 'error', error?: unknown) => void) {
    this.music = this.createVoice(true);
    // Four general and two reserved effect voices limit decoder/mixer use on older phones.
    for (let i = 0; i < 6; i++) this.effects.push(this.createVoice(false));
    api.onAudioInterruptionBegin?.(this.interrupt);
    api.onAudioInterruptionEnd?.(this.recover);
  }
  get active(): boolean { return this.unlocked; }
  get musicPlaying(): boolean { return this.music.playing; }
  get playCount(): number { return this.plays; }
  get error(): string { return this.lastError; }
  private get allowed(): boolean { return this.unlocked && !this.background && !this.interrupted && !this.destroyed; }
  private createVoice(loop: boolean): Voice {
    const audio = this.api.createInnerAudioContext();
    const voice: Voice = { audio, file: '', ready: false, pending: false, starting: false, playing: false, failed: false, requestedAt: 0, gain: 1 };
    audio.loop = loop; audio.obeyMuteSwitch = false;
    audio.onCanplay(() => {
      if (this.destroyed || voice.failed) return;
      voice.ready = true;
      if (voice.pending) this.startVoice(voice, loop);
    });
    audio.onPlay(() => {
      if (this.destroyed || voice.failed) return;
      if (!this.allowed || (loop ? this.musicVolume : this.effectsVolume) === 0) {
        if (loop) audio.pause(); else audio.stop();
        return;
      }
      voice.pending = false; voice.starting = false; voice.playing = true; this.plays++;
      if (loop) this.lastError = '';
      this.report(voice.file, 'playing');
    });
    const idle = (): void => { voice.pending = false; voice.starting = false; voice.playing = false; };
    audio.onPause(idle); audio.onStop(idle); audio.onEnded(idle);
    audio.onError(error => this.fail(voice, error));
    return voice;
  }
  private fail(voice: Voice, error: unknown): void {
    if (this.destroyed || voice.failed) return;
    voice.failed = true; voice.pending = false; voice.starting = false; voice.playing = false;
    this.lastError = `${voice.file}: ${error instanceof Error ? error.message : String(error)}`;
    try { voice.audio.stop(); } catch { /* The next gesture replaces this broken context. */ }
    this.report(voice.file, 'error', error);
  }
  private replace(voice: Voice, loop: boolean): Voice {
    voice.failed = true; voice.audio.destroy();
    return this.createVoice(loop);
  }
  setSource(file: string, url: string): void {
    if (this.destroyed) return;
    this.urls.set(file, url);
    if (file === 'music') {
      this.music.file = file;
      this.music.ready = false;
      try { this.music.audio.src = url; }
      catch (error) { this.fail(this.music, error); return; }
      this.startMusic();
    }
  }
  configure(music: number, effects: number): void {
    this.musicVolume = level(music); this.effectsVolume = level(effects);
    this.music.audio.volume = MUSIC_GAIN * this.musicVolume;
    if (this.musicVolume === 0) this.pauseMusic(); else this.startMusic();
    for (const voice of this.effects) {
      voice.audio.volume = voice.gain * this.effectsVolume;
      if (this.effectsVolume === 0) this.stopEffect(voice);
    }
  }
  unlock(): void { this.unlocked = true; this.startMusic(); }
  private request(voice: Voice, file: string, gain: number, loop: boolean): boolean {
    const url = this.urls.get(file);
    if (!url || !this.allowed) return false;
    voice.pending = true; voice.requestedAt = this.clock; voice.gain = gain;
    voice.audio.volume = gain * (loop ? this.musicVolume : this.effectsVolume);
    if (voice.file !== file) {
      voice.file = file; voice.ready = false;
      // Install listeners in createVoice before assigning src so cached local audio isn't missed.
      try { voice.audio.src = url; }
      catch (error) { this.fail(voice, error); return false; }
    }
    // play() is deliberately issued immediately, including before canplay: this
    // preserves WeChat's user-gesture audio permission and queues the native source.
    this.startVoice(voice, loop);
    return !voice.failed;
  }
  private startVoice(voice: Voice, loop: boolean): void {
    if (!voice.pending || voice.starting || voice.playing || !this.allowed || (loop ? this.musicVolume : this.effectsVolume) === 0) return;
    voice.starting = true;
    try { voice.audio.play(); } catch (error) { this.fail(voice, error); }
  }
  private startMusic(): void {
    if (!this.allowed || this.musicVolume === 0 || !this.urls.has('music')) return;
    if (this.music.failed) this.music = this.replace(this.music, true);
    if (!this.music.pending && !this.music.playing) this.request(this.music, 'music', MUSIC_GAIN, true);
  }
  play(file: string, gain: number, priority = false): boolean {
    if (!this.allowed || this.effectsVolume === 0 || !this.urls.has(file)) return false;
    const candidates = this.effects.slice(priority ? 4 : 0, priority ? 6 : 4);
    const idle = (voice: Voice): boolean => !voice.playing && !voice.pending && !voice.starting;
    let voice = candidates.find(value => idle(value) && !value.failed && value.file === file)
      ?? candidates.find(idle);
    if (!voice) return false;
    if (voice.failed) {
      const index = this.effects.indexOf(voice);
      voice = this.replace(voice, false); this.effects[index] = voice;
    }
    return this.request(voice, file, level(gain), false);
  }
  tick(seconds: number): void {
    this.clock += Math.max(0, Math.min(seconds, 0.1));
    for (const voice of [this.music, ...this.effects]) {
      if (voice.pending && this.clock - voice.requestedAt > 5) this.fail(voice, new Error('Audio readiness/playback timed out'));
    }
  }
  private pauseMusic(): void {
    const voice = this.music;
    const active = voice.pending || voice.playing || voice.starting;
    voice.pending = false; voice.starting = false; voice.playing = false;
    if (active) voice.audio.pause();
  }
  private stopEffect(voice: Voice): void {
    const active = voice.pending || voice.playing || voice.starting;
    voice.pending = false; voice.starting = false; voice.playing = false;
    if (active) voice.audio.stop();
  }
  private silence(): void { this.pauseMusic(); for (const voice of this.effects) this.stopEffect(voice); }
  pause(): void { this.background = true; this.silence(); }
  resume(): void { this.background = false; this.startMusic(); }
  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.api.offAudioInterruptionBegin?.(this.interrupt);
    this.api.offAudioInterruptionEnd?.(this.recover);
    for (const voice of [this.music, ...this.effects]) voice.audio.destroy();
    this.effects = []; this.urls.clear();
  }
}
