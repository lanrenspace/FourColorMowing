System.register(["__unresolved_0", "cc", "__unresolved_1"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, _decorator, assetManager, AudioClip, AudioSource, Component, Node, resources, NativeAudioBus, _dec, _class, _crd, ccclass, SOUNDS, FILES, FourColorAudio;

  function _reportPossibleCrUseOfAudioCue(extras) {
    _reporterNs.report("AudioCue", "../core/simulation", _context.meta, extras);
  }

  function _reportPossibleCrUseOfNativeAudioBus(extras) {
    _reporterNs.report("NativeAudioBus", "./NativeAudioBus", _context.meta, extras);
  }

  function _reportPossibleCrUseOfWeChatAudio(extras) {
    _reporterNs.report("WeChatAudio", "./NativeAudioBus", _context.meta, extras);
  }

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      _decorator = _cc._decorator;
      assetManager = _cc.assetManager;
      AudioClip = _cc.AudioClip;
      AudioSource = _cc.AudioSource;
      Component = _cc.Component;
      Node = _cc.Node;
      resources = _cc.resources;
    }, function (_unresolved_2) {
      NativeAudioBus = _unresolved_2.NativeAudioBus;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "2ae6fyGKMhML72KfYRn3s1Z", "FourColorAudio", undefined);

      __checkObsolete__(['_decorator', 'assetManager', 'AudioClip', 'AudioSource', 'Component', 'Node', 'resources']);

      ({
        ccclass
      } = _decorator);
      SOUNDS = {
        playerShot: {
          file: 'shot',
          volume: 0.38,
          cooldown: 0.1
        },
        enemyShot: {
          file: 'shot',
          volume: 0.16,
          cooldown: 0.28
        },
        hit: {
          file: 'hit',
          volume: 0.45,
          cooldown: 0.075
        },
        playerHit: {
          file: 'player-hit',
          volume: 0.65,
          cooldown: 0.18,
          priority: true
        },
        skillBomb: {
          file: 'skill-bomb',
          volume: 0.7,
          cooldown: 0.12,
          priority: true
        },
        skillPulse: {
          file: 'skill-pulse',
          volume: 0.65,
          cooldown: 0.12,
          priority: true
        },
        waveStart: {
          file: 'wave-start',
          volume: 0.45,
          cooldown: 0
        },
        waveClear: {
          file: 'wave-clear',
          volume: 0.55,
          cooldown: 0
        },
        purchase: {
          file: 'ui',
          volume: 0.42,
          cooldown: 0.05,
          priority: true
        },
        rebirth: {
          file: 'rebirth',
          volume: 0.65,
          cooldown: 0
        },
        death: {
          file: 'death',
          volume: 0.65,
          cooldown: 0
        },
        victory: {
          file: 'victory',
          volume: 0.65,
          cooldown: 0
        }
      }; // Creator 3.8's mini-game transform turns array spread of a Set into concat(Set).
      // Array.from keeps the exported file list as an actual array.

      FILES = ['music'].concat(Array.from(new Set(Object.values(SOUNDS).map(sound => sound.file))));

      _export("FourColorAudio", FourColorAudio = (_dec = ccclass('FourColorAudio'), _dec(_class = class FourColorAudio extends Component {
        constructor(...args) {
          super(...args);
          this.musicVolume = 1;
          this.effectsVolume = 1;
          this.clips = new Map();
          this.failures = new Map();
          this.music = void 0;
          this.effects = void 0;
          this.nativeBus = null;
          this.wxAudio = null;
          this.musicUnlocked = false;
          this.unlocked = false;
          this.background = false;
          this.destroyed = false;
          this.elapsed = 0;
          this.lastPlayed = new Map();
          this.urlsLoaded = 0;
          this.nativePlays = 0;
        }

        get statusText() {
          if (this.failures.size) {
            const [file, detail] = this.failures.entries().next().value;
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

        configure(music, effects) {
          var _this$effects, _this$music;

          this.musicVolume = music;
          this.effectsVolume = effects;
          if (this.music) this.music.volume = 0.18 * music;
          if (this.effectsVolume === 0) (_this$effects = this.effects) == null || _this$effects.stop();
          if (this.nativeBus) this.nativeBus.configure(music, effects);else if (this.musicVolume === 0) (_this$music = this.music) == null || _this$music.pause();else this.startDesktopMusic();
        }

        onLoad() {
          const musicNode = new Node('MusicSource');
          this.node.addChild(musicNode);
          const effectsNode = new Node('EffectsSource');
          this.node.addChild(effectsNode);
          this.music = musicNode.addComponent(AudioSource);
          this.music.loop = true;
          this.music.volume = 0.18;
          this.effects = effectsNode.addComponent(AudioSource);
          this.effects.volume = 1;
          const api = globalThis.wx;

          if (api && typeof api.createInnerAudioContext === 'function') {
            this.wxAudio = api;
            this.nativeBus = new (_crd && NativeAudioBus === void 0 ? (_reportPossibleCrUseOfNativeAudioBus({
              error: Error()
            }), NativeAudioBus) : NativeAudioBus)(api, (file, state, error) => {
              if (state === 'error') {
                const message = error instanceof Error ? error.message : String(error);
                this.failures.set(file, message);
                console.error(`[FourColorAudio] ${file} playback failed`, error);
              } else {
                this.failures.delete(file);
                this.nativePlays++;
              }
            });
            api.setInnerAudioOption == null || api.setInnerAudioOption({
              obeyMuteSwitch: false,
              mixWithOther: true,
              fail: error => {
                console.info('[FourColorAudio] optional audio mode unavailable; playback will continue', error);
              }
            }); // Load only the lightweight resource manifest; loading every AudioClip on
            // WeChat also allocates one decoder/player per file before our shared mixer.

            assetManager.loadBundle('resources', (error, bundle) => {
              if (this.destroyed) return;

              if (error || !bundle) {
                var _error$message;

                this.failures.set('resources', (_error$message = error == null ? void 0 : error.message) != null ? _error$message : '音频资源分包无法加载');
                console.error('[FourColorAudio] resources subpackage failed', error);
                return;
              }

              for (const file of FILES) {
                var _this$nativeBus;

                const info = bundle.getInfoWithPath(`audio/${file}`, AudioClip);

                if (!info) {
                  const detail = '资源清单中未找到 WAV 文件';
                  this.failures.set(file, detail);
                  console.error(`[FourColorAudio] audio/${file} metadata missing`);
                  continue;
                } // These authored source files are all PCM WAV. Resolve their native
                // URL through Creator so MD5 names and the resources subpackage stay intact.


                const url = assetManager.utils.getUrlWithUuid(info.uuid, {
                  isNative: true,
                  nativeExt: '.wav'
                });

                if (!url) {
                  this.failures.set(file, '无法解析小游戏资源路径');
                  console.error(`[FourColorAudio] audio/${file} URL missing`, info);
                  continue;
                }

                this.urlsLoaded++;
                (_this$nativeBus = this.nativeBus) == null || _this$nativeBus.setSource(file, url);
              }

              if (this.urlsLoaded === FILES.length) console.info(`[FourColorAudio] ${this.urlsLoaded} packaged audio files ready`);
            });
            return;
          }

          for (const file of FILES) {
            resources.load(`audio/${file}`, AudioClip, (error, clip) => {
              if (this.destroyed) return;

              if (error || !clip) {
                var _error$message2;

                this.failures.set(file, (_error$message2 = error == null ? void 0 : error.message) != null ? _error$message2 : '资源加载失败');
                console.error(`[FourColorAudio] load audio/${file} failed`, error);
                return;
              }

              this.clips.set(file, clip);
              if (file === 'music') this.startDesktopMusic();
            });
          }
        }

        update(dt) {
          var _this$nativeBus2;

          const step = Math.min(Math.max(dt, 0), 0.1);
          this.elapsed += step;
          (_this$nativeBus2 = this.nativeBus) == null || _this$nativeBus2.tick(step);
        }

        unlock() {
          this.unlocked = true;
          if (this.nativeBus) this.nativeBus.unlock();else this.startDesktopMusic();
        }

        playCues(cues) {
          if (!this.unlocked || this.background || this.effectsVolume === 0) return;

          for (const cue of cues) {
            var _this$lastPlayed$get;

            const spec = SOUNDS[cue],
                  previous = (_this$lastPlayed$get = this.lastPlayed.get(cue)) != null ? _this$lastPlayed$get : -Infinity;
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

        pauseForBackground() {
          var _this$music2, _this$effects2;

          this.background = true;
          if (this.nativeBus) this.nativeBus.pause();else if ((_this$music2 = this.music) != null && _this$music2.playing) this.music.pause();
          (_this$effects2 = this.effects) == null || _this$effects2.stop();
        }

        resumeAfterBackground() {
          this.background = false;
          if (this.nativeBus) this.nativeBus.resume();else this.startDesktopMusic();
        }

        startDesktopMusic() {
          if (!this.music || !this.unlocked || this.background || this.musicVolume === 0 || !this.isValid) return;
          const clip = this.clips.get('music');
          if (!clip || this.music.playing) return;
          this.music.clip = clip;
          this.music.play();
          this.musicUnlocked = true;
        }

        onDestroy() {
          var _this$nativeBus3, _this$music3, _this$effects3;

          this.destroyed = true;
          (_this$nativeBus3 = this.nativeBus) == null || _this$nativeBus3.destroy();
          this.nativeBus = null;
          (_this$music3 = this.music) == null || _this$music3.stop();
          (_this$effects3 = this.effects) == null || _this$effects3.stop();
          this.clips.clear();
          this.failures.clear();
          this.lastPlayed.clear();
        }

      }) || _class));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=8fafe589a55439697ed7bfb9bf7b6b72871c1cb1.js.map