System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, _crd, clamp;

  function _extends() { _extends = Object.assign ? Object.assign.bind() : function (target) { for (var i = 1; i < arguments.length; i++) { var source = arguments[i]; for (var key in source) { if (Object.prototype.hasOwnProperty.call(source, key)) { target[key] = source[key]; } } } return target; }; return _extends.apply(this, arguments); }

  function makeCombatViewport(width, height, halfHeight, insets, menu) {
    if (halfHeight === void 0) {
      halfHeight = 360;
    }

    if (insets === void 0) {
      insets = {};
    }

    width = Number.isFinite(width) && width > 0 ? width : 1280;
    height = Number.isFinite(height) && height > 0 ? height : 720;
    halfHeight = Number.isFinite(halfHeight) && halfHeight > 0 ? halfHeight : 360;
    var unit = 2 * halfHeight / height,
        halfWidth = width * unit / 2;
    var left = 640 - halfWidth,
        bottom = 360 - halfHeight;

    var safeValue = (key, size) => clamp(Number.isFinite(insets[key]) ? insets[key] : 0, 0, size * .15) * unit;

    return {
      left,
      right: 640 + halfWidth,
      bottom,
      top: 360 + halfHeight,
      pixelsPerUnit: 1 / unit,
      safe: {
        left: safeValue('left', width),
        right: safeValue('right', width),
        top: safeValue('top', height),
        bottom: safeValue('bottom', height)
      },
      menu: menu && [menu.x, menu.y, menu.width, menu.height].every(Number.isFinite) && menu.width > 0 && menu.height > 0 ? {
        x: left + menu.x * unit,
        y: bottom + (height - menu.y - menu.height) * unit,
        width: menu.width * unit,
        height: menu.height * unit
      } : undefined
    };
  }

  function rectsOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }
  /** Safe edges, not the fixed 1280 artboard, own the two thumb zones. */


  function combatLayout(viewport) {
    if (viewport === void 0) {
      viewport = makeCombatViewport(1280, 720);
    }

    var {
      safe
    } = viewport,
        left = viewport.left + safe.left,
        right = viewport.right - safe.right;
    var bottom = viewport.bottom + safe.bottom,
        top = viewport.top - safe.top; // About 90 CSS/window pixels for attack, 59 for skills, 44 for the mode capsule.
    // No devicePixelRatio: a retina framebuffer is not a larger physical button.

    var scale = clamp(90 / (115 * viewport.pixelsPerUnit), 1.2, 1.75);
    var reach = 138 * scale,
        thumbY = bottom + 132 * scale;
    var attack = {
      x: right - reach,
      y: thumbY,
      radius: 57.5 * scale
    };

    var skill = degrees => ({
      x: attack.x + Math.cos(degrees * Math.PI / 180) * 135 * scale,
      y: attack.y + Math.sin(degrees * Math.PI / 180) * 135 * scale,
      radius: 37.5 * scale
    });

    var joystick = {
      x: left + reach,
      y: thumbY,
      radius: 66 * scale
    };
    var buttonHeight = Math.max(64, 44 / viewport.pixelsPerUnit),
        buttonWidth = 138;
    var pause = {
      x: right - 24 - buttonWidth,
      y: top - 20 - buttonHeight,
      width: buttonWidth,
      height: buttonHeight
    };

    var shop = _extends({}, pause, {
      x: pause.x - buttonWidth - 14
    });

    var row = {
      x: shop.x - 12,
      y: shop.y,
      width: pause.x + pause.width - shop.x + 24,
      height: buttonHeight + 12
    };

    if (viewport.menu && rectsOverlap(row, viewport.menu)) {
      shop.y = pause.y = viewport.menu.y - 16 - buttonHeight;
    }

    var status = {
      x: left + 24,
      y: top - 132,
      width: 366,
      height: 98
    };
    var center = (viewport.left + viewport.right) / 2;
    var waveWidth = Math.max(240, Math.min(400, 2 * (center - (status.x + status.width + 24)), 2 * (shop.x - 20 - center)));
    return {
      viewport,
      scale,
      left,
      right,
      bottom,
      top,
      attack,
      bomb: skill(150),
      pulse: skill(190),
      joystick,
      // Small floating stick area: broad enough to acquire, but cannot steal header/buttons.
      movement: {
        x: left + 12,
        y: bottom + 12,
        width: Math.min((right - left) * .44, 520 * scale),
        height: Math.min(430 * scale, top - bottom - 236)
      },
      travel: 58 * scale,
      mode: {
        x: attack.x - 74 * scale,
        y: attack.y + attack.radius + 20 * scale,
        width: 148 * scale,
        height: 56 * scale
      },
      status,
      wave: {
        x: center - waveWidth / 2,
        y: top - 128,
        width: waveWidth,
        height: 112
      },
      shop,
      pause
    };
  }

  /** Artboard-aligned side columns, inset when the actual window is narrower or cut out. */
  function lobbyLayout(viewport, fallbackRightMargin) {
    var left = Math.max(50, viewport.left + viewport.safe.left + 24);
    var right = Math.min(1230, viewport.right - viewport.safe.right - 24);
    var top = viewport.top - viewport.safe.top;
    var width = clamp((right - left - 370) / 2, 230, 320);
    var bottom = Math.max(62, viewport.bottom + viewport.safe.bottom + 24);
    var systemRight = viewport.menu ? right : Math.min(right, 1280 - fallbackRightMargin);
    var systemSize = 62,
        systemGap = 12;
    var settings = {
      x: systemRight - 2 * systemSize - systemGap,
      y: top - 24 - systemSize,
      width: systemSize,
      height: systemSize
    };

    var help = _extends({}, settings, {
      x: systemRight - systemSize
    });

    if (viewport.menu) {
      var row = _extends({}, settings, {
        width: 2 * systemSize + systemGap
      });

      if (rectsOverlap(_extends({}, row, {
        x: row.x - 12,
        y: row.y - 12,
        width: row.width + 24,
        height: row.height + 24
      }), viewport.menu)) {
        settings.y = help.y = viewport.menu.y - 14 - systemSize;
      }
    }

    return {
      left,
      right,
      width,
      bottom,
      titleY: Math.min(607, top - 75),
      settings,
      help
    };
  }

  function joystickOrigin(point, layout) {
    var r = layout.joystick.radius,
        a = layout.movement;
    return {
      x: clamp(point.x, a.x + r, a.x + a.width - r),
      y: clamp(point.y, a.y + 96 * layout.scale, a.y + a.height - r)
    };
  }
  /** A defensive rendering ratio only; it never changes kill counts or progression. */


  function killFillRange(kills, total) {
    return Number.isFinite(kills) && Number.isFinite(total) && total > 0 ? Math.max(0, Math.min(1, kills / total)) : 0;
  }

  function containsControl(point, control, padding) {
    if (padding === void 0) {
      padding = 0;
    }

    return (point.x - control.x) ** 2 + (point.y - control.y) ** 2 <= (control.radius + padding) ** 2;
  }

  function containsCapsule(point, control) {
    var radius = control.height / 2;
    var x = Math.max(control.x + radius, Math.min(control.x + control.width - radius, point.x));
    return containsControl(point, {
      x,
      y: control.y + radius,
      radius
    });
  }

  function movementArea(point, layout) {
    if (layout === void 0) {
      layout = combatLayout();
    }

    var a = layout.movement;
    return point.x >= a.x && point.x <= a.x + a.width && point.y >= a.y && point.y <= a.y + a.height;
  }

  _export({
    makeCombatViewport: makeCombatViewport,
    rectsOverlap: rectsOverlap,
    combatLayout: combatLayout,
    lobbyLayout: lobbyLayout,
    joystickOrigin: joystickOrigin,
    killFillRange: killFillRange,
    containsControl: containsControl,
    containsCapsule: containsCapsule,
    movementArea: movementArea
  });

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "cf0c7yDWCVJgZg/DdL3cKAW", "controls", undefined);
      /** All coordinates are in the same camera-projected space as touch input. */


      clamp = (n, min, max) => Math.max(min, Math.min(max, n));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=0fd02c8c04dc0e4bc52d09940cac778bb7391aa5.js.map