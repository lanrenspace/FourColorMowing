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
        constructor() {
          super(...arguments);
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
            var [file, detail] = this.failures.entries().next().value;
            return ("\u97F3\u9891\u5F02\u5E38 " + file + "\uFF1A" + detail).slice(0, 140);
          }

          if (this.clips.size < FILES.length && this.urlsLoaded < FILES.length) return "\u97F3\u9891\u8D44\u6E90\u52A0\u8F7D\u4E2D " + (this.clips.size + this.urlsLoaded) + "/" + FILES.length;

          if (this.nativeBus) {
            if (!this.unlocked) return "\u97F3\u9891\u8D44\u6E90\u5DF2\u5C31\u7EEA\uFF08" + FILES.length + " \u4E2A\uFF09\uFF1B\u9996\u6B21\u70B9\u51FB\u540E\u542F\u52A8\u97F3\u4E50";
            if (this.nativeBus.error) return ("\u97F3\u9891\u64AD\u653E\u5F02\u5E38\uFF1A" + this.nativeBus.error).slice(0, 140);
            if (this.musicVolume > 0 && !this.nativeBus.musicPlaying) return '音效已启用；音乐正在启动，请在系统设置检查媒体音量';
            return "\u97F3\u9891\u6B63\u5E38 \xB7 \u97F3\u4E50" + (this.musicVolume > 0 ? '开启' : '已关闭') + " \xB7 " + this.nativeBus.playCount + " \u6B21\u5B9E\u9645\u64AD\u653E";
          }

          if (!this.unlocked) return '音频资源已就绪；点击游戏后启动音乐';
          return "\u97F3\u9891\u5DF2\u6FC0\u6D3B \xB7 " + (this.music.playing ? '音乐播放中' : '音乐已暂停') + " \xB7 " + this.nativePlays + " \u6B21\u97F3\u6548";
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
          var _this = this;

          var musicNode = new Node('MusicSource');
          this.node.addChild(musicNode);
          var effectsNode = new Node('EffectsSource');
          this.node.addChild(effectsNode);
          this.music = musicNode.addComponent(AudioSource);
          this.music.loop = true;
          this.music.volume = 0.18;
          this.effects = effectsNode.addComponent(AudioSource);
          this.effects.volume = 1;
          var api = globalThis.wx;

          if (api && typeof api.createInnerAudioContext === 'function') {
            this.wxAudio = api;
            this.nativeBus = new (_crd && NativeAudioBus === void 0 ? (_reportPossibleCrUseOfNativeAudioBus({
              error: Error()
            }), NativeAudioBus) : NativeAudioBus)(api, (file, state, error) => {
              if (state === 'error') {
                var message = error instanceof Error ? error.message : String(error);
                this.failures.set(file, message);
                console.error("[FourColorAudio] " + file + " playback failed", error);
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

              for (var file of FILES) {
                var _this$nativeBus;

                var info = bundle.getInfoWithPath("audio/" + file, AudioClip);

                if (!info) {
                  var detail = '资源清单中未找到 WAV 文件';
                  this.failures.set(file, detail);
                  console.error("[FourColorAudio] audio/" + file + " metadata missing");
                  continue;
                } // These authored source files are all PCM WAV. Resolve their native
                // URL through Creator so MD5 names and the resources subpackage stay intact.


                var url = assetManager.utils.getUrlWithUuid(info.uuid, {
                  isNative: true,
                  nativeExt: '.wav'
                });

                if (!url) {
                  this.failures.set(file, '无法解析小游戏资源路径');
                  console.error("[FourColorAudio] audio/" + file + " URL missing", info);
                  continue;
                }

                this.urlsLoaded++;
                (_this$nativeBus = this.nativeBus) == null || _this$nativeBus.setSource(file, url);
              }

              if (this.urlsLoaded === FILES.length) console.info("[FourColorAudio] " + this.urlsLoaded + " packaged audio files ready");
            });
            return;
          }

          var _loop = function _loop(file) {
            resources.load("audio/" + file, AudioClip, (error, clip) => {
              if (_this.destroyed) return;

              if (error || !clip) {
                var _error$message2;

                _this.failures.set(file, (_error$message2 = error == null ? void 0 : error.message) != null ? _error$message2 : '资源加载失败');

                console.error("[FourColorAudio] load audio/" + file + " failed", error);
                return;
              }

              _this.clips.set(file, clip);

              if (file === 'music') _this.startDesktopMusic();
            });
          };

          for (var file of FILES) {
            _loop(file);
          }
        }

        update(dt) {
          var _this$nativeBus2;

          var step = Math.min(Math.max(dt, 0), 0.1);
          this.elapsed += step;
          (_this$nativeBus2 = this.nativeBus) == null || _this$nativeBus2.tick(step);
        }

        unlock() {
          this.unlocked = true;
          if (this.nativeBus) this.nativeBus.unlock();else this.startDesktopMusic();
        }

        playCues(cues) {
          if (!this.unlocked || this.background || this.effectsVolume === 0) return;

          for (var cue of cues) {
            var _this$lastPlayed$get;

            var spec = SOUNDS[cue],
                previous = (_this$lastPlayed$get = this.lastPlayed.get(cue)) != null ? _this$lastPlayed$get : -Infinity;
            if (this.elapsed - previous < spec.cooldown) continue;

            if (this.nativeBus) {
              if (!this.nativeBus.play(spec.file, spec.volume, spec.priority)) continue;
            } else {
              var clip = this.clips.get(spec.file);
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
          var clip = this.clips.get('music');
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