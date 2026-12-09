export const COLORS = ['r', 'g', 'b'] as const;
export type ColorKey = typeof COLORS[number];
export type DamageColor = ColorKey | 'k';
export type RGB = Record<ColorKey, number>;
export type Resistances = RGB & { k: number };
export const rgb = (r = 0, g = 0, b = 0): RGB => ({ r, g, b });
export const BLACK_RATIO: RGB = rgb(1 / 3, 1 / 3, 1 / 3);
export const resists = (): Resistances => ({ r: 0, g: 0, b: 0, k: 0 });
export const clamp = (n: number, min: number, max: number): number => Math.max(min, Math.min(max, n));
export const NEAR_BLACK_SPREAD = 0.15;
export const MAX_BLACK_PIERCES = 3;
export const PALETTE: Record<DamageColor, readonly [number, number, number]> = {
  r: [226, 58, 58], g: [58, 224, 106], b: [58, 122, 226], k: [26, 26, 26],
};

export function normalize(weights: RGB): RGB {
  const values = COLORS.map(c => weights[c]);
  if (values.some(n => !Number.isFinite(n) || n < 0) || values.reduce((a, b) => a + b, 0) <= 0) {
    throw new Error('颜色权重必须为非负有限数，且至少一色大于零');
  }
  const total = values.reduce((a, b) => a + b, 0);
  return rgb(weights.r / total, weights.g / total, weights.b / total);
}

export function isBlack(ratio: RGB): boolean {
  return ratio.r > 0 && ratio.r === ratio.g && ratio.g === ratio.b;
}

/** Near-balanced RGB gains up to three extra targets; only exact balance unlocks black damage. */
export function projectilePierceCount(ratio: RGB): number {
  const normalized = normalize(ratio);
  const spread = Math.max(normalized.r, normalized.g, normalized.b) - Math.min(normalized.r, normalized.g, normalized.b);
  if (isBlack(ratio)) return MAX_BLACK_PIERCES;
  if (spread <= 0.05 + 1e-10) return 2;
  return spread < NEAR_BLACK_SPREAD - 1e-10 ? 1 : 0;
}

/** Maps the allocation to additive RGB. Exact three-way balance uses the special dark K color. */
export function displayColor(ratio: RGB): readonly [number, number, number] {
  if (isBlack(ratio)) return PALETTE.k;
  const normalized = normalize(ratio);
  return [normalized.r, normalized.g, normalized.b].map(channel => Math.min(255, Math.round(channel * 256))) as [number, number, number];
}

/** Black creatures resist every RGB channel equally; colored creatures focus their matching channel. */
export function enemyResistances(color: DamageColor, focused: number, cross: number): Resistances {
  const defense = resists();
  for (const channel of COLORS) defense[channel] = clamp(color === 'k' ? focused : channel === color ? focused : cross, 0, 350);
  if (color === 'k') defense.k = clamp(focused, 0, 350);
  return defense;
}

export interface Bonuses {
  increase: number;
  amplify: number;
  colorIncrease: RGB;
  colorAmplify: RGB;
  blackIncrease: number;
  blackAmplify: number;
}
export const noBonuses = (): Bonuses => ({ increase: 0, amplify: 0, colorIncrease: rgb(), colorAmplify: rgb(), blackIncrease: 0, blackAmplify: 0 });
export const reduction = (resistance: number, black = false): number => clamp(resistance, 0, 350) / 350 * (black ? 0.6 : 0.75);

/** The only damage calculation used by players, enemies and skills. No side effects. */
export function damage(base: number, ratio: RGB, bonuses: Bonuses, defense: Resistances, immunity?: ColorKey): { amount: number; black: boolean } {
  if (!Number.isFinite(base) || base < 0) throw new Error('基础伤害无效');
  const normalized = normalize(ratio);
  const black = isBlack(ratio);
  const byColor = COLORS.map(c => base * normalized[c] * (c === 'r' ? 1.2 : 1)
    * (1 + bonuses.increase + bonuses.colorIncrease[c]) * (1 + bonuses.amplify + bonuses.colorAmplify[c]));
  const amount = black
    ? byColor.reduce((a, b) => a + b, 0) * (1 + bonuses.blackIncrease) * (1 + bonuses.blackAmplify) * (1 - reduction(defense.k, true))
    : byColor.reduce((sum, n, i) => sum + (COLORS[i] === immunity ? 0 : n * (1 - reduction(defense[COLORS[i]]))), 0);
  return { amount, black };
}

export interface SlowState { amount: number; remaining: number }
export const newSlow = (): SlowState => ({ amount: 0, remaining: 0 });
export function applyBlueSlow(state: SlowState, blueRatio: number, multiplier = 1): void {
  const amount = clamp(blueRatio * 0.25 * multiplier, 0, 0.6);
  if (amount <= 0) return;
  state.amount = Math.max(state.remaining > 0 ? state.amount : 0, amount);
  state.remaining = 2;
}
export function tickSlow(state: SlowState, dt: number): void {
  state.remaining = Math.max(0, state.remaining - dt);
  if (state.remaining === 0) state.amount = 0;
}
