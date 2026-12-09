System.register(["__unresolved_0", "cc"], function (_export, _context) {
  "use strict";

  var _reporterNs, _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, sys, WeChatPlatform, _crd;

  function _reportPossibleCrUseOfControlRect(extras) {
    _reporterNs.report("ControlRect", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfScreenInsets(extras) {
    _reporterNs.report("ScreenInsets", "../core/controls", _context.meta, extras);
  }

  function _reportPossibleCrUseOfStoragePort(extras) {
    _reporterNs.report("StoragePort", "../core/save", _context.meta, extras);
  }

  _export("WeChatPlatform", void 0);

  return {
    setters: [function (_unresolved_) {
      _reporterNs = _unresolved_;
    }, function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      sys = _cc.sys;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "f3bc2Yqwk1A7oVwx7E97T4I", "WeChatPlatform", undefined);

      __checkObsolete__(['sys']);

      _export("WeChatPlatform", WeChatPlatform = class WeChatPlatform {
        constructor() {
          this.wx = globalThis.wx;
          this.isWeChat = !!this.wx;
        }

        get(key) {
          if (this.wx) {
            var _value = this.wx.getStorageSync(key);

            if (_value === undefined || _value === null || _value === '') return null;
            return typeof _value === 'string' ? _value : JSON.stringify(_value);
          }

          return sys.localStorage.getItem(key);
        }

        set(key, value) {
          if (this.wx) this.wx.setStorageSync(key, value);else sys.localStorage.setItem(key, value);
        }

        listen(hide, show) {
          if (!this.wx) return () => {};
          this.wx.onHide(hide);
          this.wx.onShow(show);
          return () => {
            this.wx.offHide(hide);
            this.wx.offShow(show);
          };
        }
        /** Window/CSS pixels, never framebuffer pixels. Native menu is a top-only obstacle. */


        combatScreen() {
          try {
            var _this$wx;

            var info = (_this$wx = this.wx) == null || _this$wx.getWindowInfo == null ? void 0 : _this$wx.getWindowInfo();
            if (!info || !Number.isFinite(info.windowWidth) || !Number.isFinite(info.windowHeight) || info.windowWidth <= 0 || info.windowHeight <= 0) return null;
            var area = info.safeArea;
            var menu;

            try {
              var _this$wx2;

              var box = (_this$wx2 = this.wx) == null || _this$wx2.getMenuButtonBoundingClientRect == null ? void 0 : _this$wx2.getMenuButtonBoundingClientRect();
              if (box) menu = {
                x: box.left,
                y: box.top,
                width: box.right - box.left,
                height: box.bottom - box.top
              };
            } catch (_unused) {
              /* Safe-area information remains usable when the optional menu API fails. */
            }

            return {
              width: info.windowWidth,
              height: info.windowHeight,
              insets: area ? {
                left: area.left,
                right: info.windowWidth - area.right,
                top: area.top,
                bottom: info.windowHeight - area.bottom
              } : {},
              menu
            };
          } catch (_unused2) {
            return null;
          }
        }
        /** Legacy lobby margin. Combat uses independent safe edges and menu geometry. */


        rightSafeMargin() {
          try {
            var _this$wx3, _this$wx4;

            var info = (_this$wx3 = this.wx) == null || _this$wx3.getWindowInfo == null ? void 0 : _this$wx3.getWindowInfo();
            var capsule = (_this$wx4 = this.wx) == null || _this$wx4.getMenuButtonBoundingClientRect == null ? void 0 : _this$wx4.getMenuButtonBoundingClientRect();
            if (!info) return 24;
            var safe = info.safeArea ? info.windowWidth - info.safeArea.right : 0;
            var menu = capsule ? info.windowWidth - capsule.left : 0;
            return Math.max(24, Math.min(230, (safe + menu) / info.windowWidth * 1280));
          } catch (_unused3) {
            return 140;
          }
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=5f2c72ce90eaca8139a430c8a1548fb2a5bf8a37.js.map