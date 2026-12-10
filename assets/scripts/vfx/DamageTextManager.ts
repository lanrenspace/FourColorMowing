import { _decorator, Color, Component, instantiate, Label, LabelOutline, math, Node, NodePool, Prefab, Tween, tween, UIOpacity, UITransform, Vec3 } from 'cc';
import type { RGB } from '../core/color';

const { ccclass, property } = _decorator;

export enum DamageElement {
  NORMAL = 'NORMAL', RED = 'RED', GREEN = 'GREEN', BLUE = 'BLUE', BLACKOUT = 'BLACKOUT',
}

const ELEMENT_COLORS: Record<DamageElement, Color> = {
  NORMAL: new Color(245, 248, 255), RED: new Color(255, 75, 105), GREEN: new Color(46, 230, 138),
  BLUE: new Color(77, 156, 255), BLACKOUT: new Color(185, 130, 255),
};
const OUTLINE = new Color(0, 0, 0);
const BLACKOUT_OUTLINE = new Color(30, 15, 55);
const WARM_COUNT = 60;
const MAX_VISIBLE = 80;

/** Blackout takes precedence; mixed hits use the dominant channel (ties: R, G, B). */
export function damageElement(ratio: RGB, black: boolean): DamageElement {
  if (black) return DamageElement.BLACKOUT;
  if (Math.max(ratio.r, ratio.g, ratio.b) <= 0) return DamageElement.NORMAL;
  if (ratio.r >= ratio.g && ratio.r >= ratio.b) return DamageElement.RED;
  return ratio.g >= ratio.b ? DamageElement.GREEN : DamageElement.BLUE;
}

@ccclass('DamageTextManager')
export class DamageTextManager extends Component {
  private static current: DamageTextManager | null = null;
  static get instance(): DamageTextManager | null { return this.current; }

  @property(Prefab) damageLabelPrefab: Prefab | null = null;
  @property(Node) textLayer: Node | null = null;

  private readonly pool = new NodePool();
  private readonly live = new Map<Node, boolean>();

  onLoad(): void {
    DamageTextManager.current = this;
    this.warmPool();
  }

  // Also called after the runtime Canvas loads the prefab from resources.
  warmPool(): void {
    if (!this.damageLabelPrefab) return;
    while (this.pool.size() + this.live.size < WARM_COUNT) this.pool.put(instantiate(this.damageLabelPrefab));
  }

  showDamage(worldPos: Vec3, damage: number, element = DamageElement.NORMAL, isCrit = false): void {
    const transform = this.textLayer?.getComponent(UITransform);
    if (!this.damageLabelPrefab || !transform || !Number.isFinite(damage) || damage <= 0) return;
    if (this.live.size >= MAX_VISIBLE) {
      if (!isCrit) return;
      // Make room for a critical hit without allocating beyond the hard cap.
      for (const [node, critical] of this.live) {
        if (!critical) { this.recycleNode(node); break; }
      }
      if (this.live.size >= MAX_VISIBLE) return;
    }
    const node = this.pool.get() ?? instantiate(this.damageLabelPrefab);
    const label = node.getComponent(Label)!;
    const opacity = node.getComponent(UIOpacity)!;
    const outline = node.getComponent(LabelOutline)!;
    const start = transform.convertToNodeSpaceAR(worldPos);
    start.x += math.randomRange(-22, 22);
    start.y += math.randomRange(15, 35);
    start.z = 0;
    node.setPosition(start);
    node.setScale(isCrit ? 0.4 : 0.7, isCrit ? 0.4 : 0.7, 1);
    const text = String(Math.max(1, Math.round(damage)));
    label.string = isCrit ? `${text}!` : text;
    label.color = ELEMENT_COLORS[element] ?? ELEMENT_COLORS.NORMAL;
    outline.color = element === DamageElement.BLACKOUT ? BLACKOUT_OUTLINE : OUTLINE;
    opacity.opacity = 255;
    this.live.set(node, isCrit);
    node.parent = this.textLayer;
    if (isCrit) this.playCritAnim(node, opacity, start);
    else this.playNormalAnim(node, opacity, start);
  }

  private playNormalAnim(node: Node, opacity: UIOpacity, start: Vec3): void {
    const end = new Vec3(start.x + math.randomRange(-12, 12), start.y + 65, 0);
    tween(node).to(0.10, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
      .to(0.45, { position: end }, { easing: 'quadOut' }).start();
    this.fade(node, opacity, 0.32, 0.23);
  }

  private playCritAnim(node: Node, opacity: UIOpacity, start: Vec3): void {
    const dir = math.random() > 0.5 ? 1 : -1;
    const peak = new Vec3(start.x + dir * 26, start.y + 85, 0);
    const drop = new Vec3(start.x + dir * 42, start.y + 55, 0);
    tween(node).to(0.08, { scale: new Vec3(1.48, 1.48, 1) }, { easing: 'backOut' })
      .parallel(tween<Node>().to(0.18, { scale: new Vec3(1.22, 1.22, 1) }),
        tween<Node>().to(0.24, { position: peak }, { easing: 'quadOut' }))
      .to(0.28, { position: drop }, { easing: 'quadIn' }).start();
    this.fade(node, opacity, 0.45, 0.20);
  }

  private fade(node: Node, opacity: UIOpacity, delay: number, duration: number): void {
    tween(opacity).delay(delay).to(duration, { opacity: 0 }).call(() => this.recycleNode(node)).start();
  }

  private recycleNode(node: Node): void {
    if (!this.live.delete(node)) return;
    Tween.stopAllByTarget(node);
    Tween.stopAllByTarget(node.getComponent(UIOpacity)!);
    this.pool.put(node);
  }

  clear(): void { for (const node of this.live.keys()) this.recycleNode(node); }

  onDisable(): void { this.clear(); }
  onDestroy(): void {
    this.clear();
    this.pool.clear();
    if (DamageTextManager.current === this) DamageTextManager.current = null;
  }
}
