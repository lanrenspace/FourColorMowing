export interface ControlPoint { x: number; y: number }
export interface RoundControl extends ControlPoint { radius: number }
export interface ControlRect extends ControlPoint { width: number; height: number }
export interface ScreenInsets { left: number; right: number; top: number; bottom: number }
/** All coordinates are in the same camera-projected space as touch input. */
export interface CombatViewport extends ScreenInsets {
  pixelsPerUnit: number;
  safe: ScreenInsets;
  menu?: ControlRect;
}
const clamp = (n: number, min: number, max: number): number => Math.max(min, Math.min(max, n));
export function makeCombatViewport(width: number, height: number, halfHeight = 360,
  insets: Partial<ScreenInsets> = {}, menu?: ControlRect): CombatViewport {
  width = Number.isFinite(width) && width > 0 ? width : 1280;
  height = Number.isFinite(height) && height > 0 ? height : 720;
  halfHeight = Number.isFinite(halfHeight) && halfHeight > 0 ? halfHeight : 360;
  const unit = 2 * halfHeight / height, halfWidth = width * unit / 2;
  const left = 640 - halfWidth, bottom = 360 - halfHeight;
  const safeValue = (key: keyof ScreenInsets, size: number): number =>
    clamp(Number.isFinite(insets[key]) ? insets[key]! : 0, 0, size * .15) * unit;
  return {
    left, right: 640 + halfWidth, bottom, top: 360 + halfHeight, pixelsPerUnit: 1 / unit,
    safe: { left: safeValue('left', width), right: safeValue('right', width), top: safeValue('top', height), bottom: safeValue('bottom', height) },
    menu: menu && [menu.x, menu.y, menu.width, menu.height].every(Number.isFinite) && menu.width > 0 && menu.height > 0
      ? { x: left + menu.x * unit, y: bottom + (height - menu.y - menu.height) * unit, width: menu.width * unit, height: menu.height * unit } : undefined,
  };
}
export function rectsOverlap(a: ControlRect, b: ControlRect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
/** Safe edges, not the fixed 1280 artboard, own the two thumb zones. */
export function combatLayout(viewport: CombatViewport = makeCombatViewport(1280,720)) {
  const { safe } = viewport, left = viewport.left + safe.left, right = viewport.right - safe.right;
  const bottom = viewport.bottom + safe.bottom, top = viewport.top - safe.top;
  // About 90 CSS/window pixels for attack and 59 for skills.
  // No devicePixelRatio: a retina framebuffer is not a larger physical button.
  const scale = clamp(90 / (115 * viewport.pixelsPerUnit), 1.2, 1.75);
  const reach = 138 * scale, thumbY = bottom + 132 * scale;
  const attack: RoundControl = { x: right - reach, y: thumbY, radius: 57.5 * scale };
  const skill = (degrees: number): RoundControl => ({
    x: attack.x + Math.cos(degrees * Math.PI / 180) * 135 * scale,
    y: attack.y + Math.sin(degrees * Math.PI / 180) * 135 * scale,
    radius: 37.5 * scale,
  });
  const joystick = { x: left + reach, y: thumbY, radius: 66 * scale };
  const buttonSize = Math.max(64, 44 / viewport.pixelsPerUnit);
  const pause = { x: right - 24 - buttonSize, y: top - 20 - buttonSize, width: buttonSize, height: buttonSize };
  const shop = { ...pause, x: pause.x - buttonSize - 12 };
  const row = { x: shop.x, y: shop.y, width: pause.x + pause.width - shop.x, height: buttonSize };
  if (viewport.menu && rectsOverlap(row, viewport.menu)) {
    shop.y = pause.y = viewport.menu.y - 16 - buttonSize;
  }
  const status = { x: left + 24, y: top - 132, width: 366, height: 98 };
  const center = (viewport.left + viewport.right) / 2;
  const waveWidth = Math.max(240, Math.min(400, 2 * (center - (status.x + status.width + 24)), 2 * (shop.x - 20 - center)));
  return {
    viewport, scale, left, right, bottom, top, attack, bomb: skill(150), pulse: skill(190), joystick,
    // Small floating stick area: broad enough to acquire, but cannot steal header/buttons.
    movement: { x: left + 12, y: bottom + 12, width: Math.min((right-left)*.44, 520*scale), height: Math.min(430*scale, top-bottom-236) },
    travel: 58 * scale,
    status, wave: { x: center - waveWidth/2, y: top - 128, width: waveWidth, height: 112 }, shop, pause,
  };
}
export type CombatLayout = ReturnType<typeof combatLayout>;

/** Artboard-aligned side columns, inset when the actual window is narrower or cut out. */
export function lobbyLayout(viewport: CombatViewport, fallbackRightMargin: number) {
  // Fill the real window: columns hug the safe edges instead of the 1280 artboard.
  const left = viewport.left + viewport.safe.left + 32;
  const right = viewport.right - viewport.safe.right - 32;
  const top = viewport.top - viewport.safe.top;
  const width = clamp((right - left - 420) / 2, 230, 380);
  const bottom = Math.max(62, viewport.bottom + viewport.safe.bottom + 24);
  const systemSize = 62, systemGap = 12;
  const menu = viewport.menu;
  // With a WeChat capsule, sit to its left (16px gap) and center on it vertically.
  // The capsule rect excludes WeChat's optional "更多游戏" pill to its left; reserve about one capsule width for it.
  const systemRight = menu ? Math.min(right, menu.x - menu.width - 28) : Math.min(right, 1280 - fallbackRightMargin);
  const systemY = menu ? menu.y + menu.height / 2 - systemSize / 2 : top - 24 - systemSize;
  const settings: ControlRect = { x: systemRight - 2 * systemSize - systemGap, y: Math.min(systemY, top - 8 - systemSize), width: systemSize, height: systemSize };
  const help = { ...settings, x: systemRight - systemSize };
  return { left, right, width, bottom, titleY: Math.min(607, top - 75), settings, help };
}
export function joystickOrigin(point: ControlPoint, layout: CombatLayout): ControlPoint {
  const r = layout.joystick.radius, a = layout.movement;
  return { x: clamp(point.x, a.x+r, a.x+a.width-r), y: clamp(point.y, a.y+96*layout.scale, a.y+a.height-r) };
}
/** A defensive rendering ratio only; it never changes kill counts or progression. */
export function killFillRange(kills: number, total: number): number {
  return Number.isFinite(kills) && Number.isFinite(total) && total > 0
    ? Math.max(0, Math.min(1, kills / total)) : 0;
}
export function containsControl(point: ControlPoint, control: RoundControl, padding = 0): boolean {
  return (point.x - control.x) ** 2 + (point.y - control.y) ** 2 <= (control.radius + padding) ** 2;
}
export function movementArea(point: ControlPoint, layout: CombatLayout = combatLayout()): boolean {
  const a = layout.movement;
  return point.x >= a.x && point.x <= a.x+a.width && point.y >= a.y && point.y <= a.y+a.height;
}
