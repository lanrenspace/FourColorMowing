System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, _crd, COLORS, rgb, BLACK_RATIO, resists, clamp, NEAR_BLACK_SPREAD, MAX_BLACK_PIERCES, PALETTE, noBonuses, reduction, newSlow;

  function normalize(weights) {
    var values = COLORS.map(c => weights[c]);

    if (values.some(n => !Number.isFinite(n) || n < 0) || values.reduce((a, b) => a + b, 0) <= 0) {
      throw new Error('颜色权重必须为非负有限数，且至少一色大于零');
    }

    var total = values.reduce((a, b) => a + b, 0);
    return rgb(weights.r / total, weights.g / total, weights.b / total);
  }

  function isBlack(ratio) {
    return ratio.r > 0 && ratio.r === ratio.g && ratio.g === ratio.b;
  }
  /** Near-balanced RGB gains up to three extra targets; only exact balance unlocks black damage. */


  function projectilePierceCount(ratio) {
    var normalized = normalize(ratio);
    var spread = Math.max(normalized.r, normalized.g, normalized.b) - Math.min(normalized.r, normalized.g, normalized.b);
    if (isBlack(ratio)) return MAX_BLACK_PIERCES;
    if (spread <= 0.05 + 1e-10) return 2;
    return spread < NEAR_BLACK_SPREAD - 1e-10 ? 1 : 0;
  }
  /** Maps the allocation to additive RGB. Exact three-way balance uses the special dark K color. */


  function displayColor(ratio) {
    if (isBlack(ratio)) return PALETTE.k;
    var normalized = normalize(ratio);
    return [normalized.r, normalized.g, normalized.b].map(channel => Math.min(255, Math.round(channel * 256)));
  }
  /** Black creatures resist every RGB channel equally; colored creatures focus their matching channel. */


  function enemyResistances(color, focused, cross) {
    var defense = resists();

    for (var channel of COLORS) defense[channel] = clamp(color === 'k' ? focused : channel === color ? focused : cross, 0, 350);

    if (color === 'k') defense.k = clamp(focused, 0, 350);
    return defense;
  }

  /** The only damage calculation used by players, enemies and skills. No side effects. */
  function damage(base, ratio, bonuses, defense, immunity) {
    if (!Number.isFinite(base) || base < 0) throw new Error('基础伤害无效');
    var normalized = normalize(ratio);
    var black = isBlack(ratio);
    var byColor = COLORS.map(c => base * normalized[c] * (c === 'r' ? 1.2 : 1) * (1 + bonuses.increase + bonuses.colorIncrease[c]) * (1 + bonuses.amplify + bonuses.colorAmplify[c]));
    var amount = black ? byColor.reduce((a, b) => a + b, 0) * (1 + bonuses.blackIncrease) * (1 + bonuses.blackAmplify) * (1 - reduction(defense.k, true)) : byColor.reduce((sum, n, i) => sum + (COLORS[i] === immunity ? 0 : n * (1 - reduction(defense[COLORS[i]]))), 0);
    return {
      amount,
      black
    };
  }

  function applyBlueSlow(state, blueRatio, multiplier) {
    if (multiplier === void 0) {
      multiplier = 1;
    }

    var amount = clamp(blueRatio * 0.25 * multiplier, 0, 0.6);
    if (amount <= 0) return;
    state.amount = Math.max(state.remaining > 0 ? state.amount : 0, amount);
    state.remaining = 2;
  }

  function tickSlow(state, dt) {
    state.remaining = Math.max(0, state.remaining - dt);
    if (state.remaining === 0) state.amount = 0;
  }

  _export({
    normalize: normalize,
    isBlack: isBlack,
    projectilePierceCount: projectilePierceCount,
    displayColor: displayColor,
    enemyResistances: enemyResistances,
    damage: damage,
    applyBlueSlow: applyBlueSlow,
    tickSlow: tickSlow
  });

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "c4150e3kwVNga825r6k/D2B", "color", undefined);

      _export("COLORS", COLORS = ['r', 'g', 'b']);

      _export("rgb", rgb = function rgb(r, g, b) {
        if (r === void 0) {
          r = 0;
        }

        if (g === void 0) {
          g = 0;
        }

        if (b === void 0) {
          b = 0;
        }

        return {
          r,
          g,
          b
        };
      });

      _export("BLACK_RATIO", BLACK_RATIO = rgb(1 / 3, 1 / 3, 1 / 3));

      _export("resists", resists = () => ({
        r: 0,
        g: 0,
        b: 0,
        k: 0
      }));

      _export("clamp", clamp = (n, min, max) => Math.max(min, Math.min(max, n)));

      _export("NEAR_BLACK_SPREAD", NEAR_BLACK_SPREAD = 0.15);

      _export("MAX_BLACK_PIERCES", MAX_BLACK_PIERCES = 3);

      _export("PALETTE", PALETTE = {
        r: [226, 58, 58],
        g: [58, 224, 106],
        b: [58, 122, 226],
        k: [26, 26, 26]
      });

      _export("noBonuses", noBonuses = () => ({
        increase: 0,
        amplify: 0,
        colorIncrease: rgb(),
        colorAmplify: rgb(),
        blackIncrease: 0,
        blackAmplify: 0
      }));

      _export("reduction", reduction = function reduction(resistance, black) {
        if (black === void 0) {
          black = false;
        }

        return clamp(resistance, 0, 350) / 350 * (black ? 0.6 : 0.75);
      });

      _export("newSlow", newSlow = () => ({
        amount: 0,
        remaining: 0
      }));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=200f44ce1bb9f81db0c36f634c3483a70e2f9b83.js.map