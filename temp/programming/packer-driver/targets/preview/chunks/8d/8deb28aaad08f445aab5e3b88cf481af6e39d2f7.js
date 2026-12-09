System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, NativeAudioBus, _crd, MUSIC_GAIN, level;

  _export("NativeAudioBus", void 0);

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "b02e254iDlAWZP6EbXp/gAw", "NativeAudioBus", undefined);
      /** Small event-driven WeChat mixer. Does not load a second set of Cocos AudioClips. */


      MUSIC_GAIN = 0.32;

      level = value => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1;

      _export("NativeAudioBus", NativeAudioBus = class NativeAudioBus {
        constructor(api, report) {
          this.urls = new Map();
          this.music = void 0;
          this.effects = [];
          this.musicVolume = 1;
          this.effectsVolume = 1;
          this.unlocked = false;
          this.background = false;
          this.interrupted = false;
          this.destroyed = false;
          this.clock = 0;
          this.plays = 0;
          this.lastError = '';

          this.interrupt = () => {
            this.interrupted = true;
            this.silence();
          };

          this.recover = () => {
            this.interrupted = false;
            this.startMusic();
          };

          this.api = api;
          this.report = report;
          this.music = this.createVoice(true); // Four general and two reserved effect voices limit decoder/mixer use on older phones.

          for (var i = 0; i < 6; i++) this.effects.push(this.createVoice(false));

          api.onAudioInterruptionBegin == null || api.onAudioInterruptionBegin(this.interrupt);
          api.onAudioInterruptionEnd == null || api.onAudioInterruptionEnd(this.recover);
        }

        get active() {
          return this.unlocked;
        }

        get musicPlaying() {
          return this.music.playing;
        }

        get playCount() {
          return this.plays;
        }

        get error() {
          return this.lastError;
        }

        get allowed() {
          return this.unlocked && !this.background && !this.interrupted && !this.destroyed;
        }

        createVoice(loop) {
          var audio = this.api.createInnerAudioContext();
          var voice = {
            audio,
            file: '',
            ready: false,
            pending: false,
            starting: false,
            playing: false,
            failed: false,
            requestedAt: 0,
            gain: 1
          };
          audio.loop = loop;
          audio.obeyMuteSwitch = false;
          audio.onCanplay(() => {
            if (this.destroyed || voice.failed) return;
            voice.ready = true;
            if (voice.pending) this.startVoice(voice, loop);
          });
          audio.onPlay(() => {
            if (this.destroyed || voice.failed) return;

            if (!this.allowed || (loop ? this.musicVolume : this.effectsVolume) === 0) {
              if (loop) audio.pause();else audio.stop();
              return;
            }

            voice.pending = false;
            voice.starting = false;
            voice.playing = true;
            this.plays++;
            if (loop) this.lastError = '';
            this.report(voice.file, 'playing');
          });

          var idle = () => {
            voice.pending = false;
            voice.starting = false;
            voice.playing = false;
          };

          audio.onPause(idle);
          audio.onStop(idle);
          audio.onEnded(idle);
          audio.onError(error => this.fail(voice, error));
          return voice;
        }

        fail(voice, error) {
          if (this.destroyed || voice.failed) return;
          voice.failed = true;
          voice.pending = false;
          voice.starting = false;
          voice.playing = false;
          this.lastError = voice.file + ": " + (error instanceof Error ? error.message : String(error));

          try {
            voice.audio.stop();
          } catch (_unused) {
            /* The next gesture replaces this broken context. */
          }

          this.report(voice.file, 'error', error);
        }

        replace(voice, loop) {
          voice.failed = true;
          voice.audio.destroy();
          return this.createVoice(loop);
        }

        setSource(file, url) {
          if (this.destroyed) return;
          this.urls.set(file, url);

          if (file === 'music') {
            this.music.file = file;
            this.music.ready = false;

            try {
              this.music.audio.src = url;
            } catch (error) {
              this.fail(this.music, error);
              return;
            }

            this.startMusic();
          }
        }

        configure(music, effects) {
          this.musicVolume = level(music);
          this.effectsVolume = level(effects);
          this.music.audio.volume = MUSIC_GAIN * this.musicVolume;
          if (this.musicVolume === 0) this.pauseMusic();else this.startMusic();

          for (var voice of this.effects) {
            voice.audio.volume = voice.gain * this.effectsVolume;
            if (this.effectsVolume === 0) this.stopEffect(voice);
          }
        }

        unlock() {
          this.unlocked = true;
          this.startMusic();
        }

        request(voice, file, gain, loop) {
          var url = this.urls.get(file);
          if (!url || !this.allowed) return false;
          voice.pending = true;
          voice.requestedAt = this.clock;
          voice.gain = gain;
          voice.audio.volume = gain * (loop ? this.musicVolume : this.effectsVolume);

          if (voice.file !== file) {
            voice.file = file;
            voice.ready = false; // Install listeners in createVoice before assigning src so cached local audio isn't missed.

            try {
              voice.audio.src = url;
            } catch (error) {
              this.fail(voice, error);
              return false;
            }
          } // play() is deliberately issued immediately, including before canplay: this
          // preserves WeChat's user-gesture audio permission and queues the native source.


          this.startVoice(voice, loop);
          return !voice.failed;
        }

        startVoice(voice, loop) {
          if (!voice.pending || voice.starting || voice.playing || !this.allowed || (loop ? this.musicVolume : this.effectsVolume) === 0) return;
          voice.starting = true;

          try {
            voice.audio.play();
          } catch (error) {
            this.fail(voice, error);
          }
        }

        startMusic() {
          if (!this.allowed || this.musicVolume === 0 || !this.urls.has('music')) return;
          if (this.music.failed) this.music = this.replace(this.music, true);
          if (!this.music.pending && !this.music.playing) this.request(this.music, 'music', MUSIC_GAIN, true);
        }

        play(file, gain, priority) {
          var _candidates$find;

          if (priority === void 0) {
            priority = false;
          }

          if (!this.allowed || this.effectsVolume === 0 || !this.urls.has(file)) return false;
          var candidates = this.effects.slice(priority ? 4 : 0, priority ? 6 : 4);

          var idle = voice => !voice.playing && !voice.pending && !voice.starting;

          var voice = (_candidates$find = candidates.find(value => idle(value) && !value.failed && value.file === file)) != null ? _candidates$find : candidates.find(idle);
          if (!voice) return false;

          if (voice.failed) {
            var index = this.effects.indexOf(voice);
            voice = this.replace(voice, false);
            this.effects[index] = voice;
          }

          return this.request(voice, file, level(gain), false);
        }

        tick(seconds) {
          this.clock += Math.max(0, Math.min(seconds, 0.1));

          for (var voice of [this.music, ...this.effects]) {
            if (voice.pending && this.clock - voice.requestedAt > 5) this.fail(voice, new Error('Audio readiness/playback timed out'));
          }
        }

        pauseMusic() {
          var voice = this.music;
          var active = voice.pending || voice.playing || voice.starting;
          voice.pending = false;
          voice.starting = false;
          voice.playing = false;
          if (active) voice.audio.pause();
        }

        stopEffect(voice) {
          var active = voice.pending || voice.playing || voice.starting;
          voice.pending = false;
          voice.starting = false;
          voice.playing = false;
          if (active) voice.audio.stop();
        }

        silence() {
          this.pauseMusic();

          for (var voice of this.effects) this.stopEffect(voice);
        }

        pause() {
          this.background = true;
          this.silence();
        }

        resume() {
          this.background = false;
          this.startMusic();
        }

        destroy() {
          var _this$api$offAudioInt, _this$api, _this$api$offAudioInt2, _this$api2;

          if (this.destroyed) return;
          this.destroyed = true;
          (_this$api$offAudioInt = (_this$api = this.api).offAudioInterruptionBegin) == null || _this$api$offAudioInt.call(_this$api, this.interrupt);
          (_this$api$offAudioInt2 = (_this$api2 = this.api).offAudioInterruptionEnd) == null || _this$api$offAudioInt2.call(_this$api2, this.recover);

          for (var voice of [this.music, ...this.effects]) voice.audio.destroy();

          this.effects = [];
          this.urls.clear();
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=8deb28aaad08f445aab5e3b88cf481af6e39d2f7.js.map