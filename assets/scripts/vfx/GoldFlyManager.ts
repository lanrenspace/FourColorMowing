import { _decorator, Component, instantiate, Node, NodePool, Prefab, Tween, UITransform, Vec3, math, tween } from 'cc';

const { ccclass, property } = _decorator;
const POOL_SIZE = 30;

@ccclass('GoldFlyManager')
export class GoldFlyManager extends Component {
  static instance: GoldFlyManager | null = null;

  @property(Prefab)
  goldCoinPrefab: Prefab | null = null;

  @property(Node)
  targetGoldIcon: Node | null = null;

  @property(Node)
  effectLayer: Node | null = null;

  private readonly pool = new NodePool();
  private readonly flying = new Set<Node>();
  private readonly waitingForArrival = new Set<() => void>();
  private bump: Tween<Node> | null = null;
  private readonly iconScale = new Vec3(1, 1, 1);

  get isFlying(): boolean { return this.flying.size > 0; }

  onLoad(): void {
    GoldFlyManager.instance = this;
    this.warmPool();
  }

  /** Also called when the runtime HUD finishes loading the prefab. */
  warmPool(): void {
    if (!this.goldCoinPrefab) return;
    for (let i = this.pool.size() + this.flying.size; i < POOL_SIZE; i++) {
      this.pool.put(instantiate(this.goldCoinPrefab));
    }
  }

  /** The start position is the defeated enemy's projection in UI world space. */
  playGoldFly(worldPos: Vec3, dropCount = 3, onFirstArrive?: () => void): void {
    const layer = this.effectLayer;
    const transform = layer?.getComponent(UITransform);
    if (!layer || !transform || !this.targetGoldIcon?.activeInHierarchy || !this.goldCoinPrefab) {
      onFirstArrive?.();
      return;
    }
    const visibleCount = Math.min(Math.max(1, Math.floor(dropCount)), 12, this.pool.size());
    if (!visibleCount) {
      if (onFirstArrive) this.waitingForArrival.add(onFirstArrive);
      return;
    }
    const start = transform.convertToNodeSpaceAR(worldPos);
    const end = transform.convertToNodeSpaceAR(this.targetGoldIcon.worldPosition);
    let firstArrive = onFirstArrive;
    for (let i = 0; i < visibleCount; i++) {
      const node = this.pool.get()!;
      this.flying.add(node);
      layer.addChild(node);
      node.setPosition(start.x, start.y, 0);
      node.setScale(0.3, 0.3, 1);

      const angle = math.randomRange(0, Math.PI * 2);
      const radius = math.randomRange(35, 85);
      const scatter = new Vec3(start.x + Math.cos(angle) * radius, start.y + Math.sin(angle) * radius, 0);
      const midX = (scatter.x + end.x) / 2 + math.randomRange(-140, 140);
      const midY = (scatter.y + end.y) / 2 + math.randomRange(-100, 100);
      tween(node)
        .to(0.14, { position: scatter, scale: new Vec3(1.05, 1.05, 1) }, { easing: 'backOut' })
        .delay(0.08 + i * 0.035)
        .to(math.randomRange(0.36, 0.48), {}, {
          onUpdate: (_, ratio = 0) => {
            const t = ratio * ratio;
            const rest = 1 - t;
            node.setPosition(rest * rest * scatter.x + 2 * t * rest * midX + t * t * end.x,
              rest * rest * scatter.y + 2 * t * rest * midY + t * t * end.y, 0);
            const scale = math.lerp(1.05, 0.65, t);
            node.setScale(scale, scale, 1);
          },
        })
        .call(() => {
          this.flying.delete(node);
          this.pool.put(node);
          this.bumpTargetIcon();
          const arrived = firstArrive;
          firstArrive = undefined;
          for (const waiting of this.waitingForArrival) waiting();
          this.waitingForArrival.clear();
          arrived?.();
        })
        .start();
    }
  }

  clear(): void {
    for (const node of this.flying) {
      Tween.stopAllByTarget(node);
      this.pool.put(node);
    }
    this.flying.clear();
    this.waitingForArrival.clear();
    if (this.bump) {
      this.bump.stop();
      this.bump = null;
      this.targetGoldIcon?.setScale(this.iconScale);
    }
  }

  onDestroy(): void {
    this.bump?.stop();
    for (const node of this.flying) {
      Tween.stopAllByTarget(node);
      node.destroy();
    }
    this.flying.clear();
    this.waitingForArrival.clear();
    this.pool.clear();
    if (GoldFlyManager.instance === this) GoldFlyManager.instance = null;
  }

  private bumpTargetIcon(): void {
    const icon = this.targetGoldIcon;
    if (this.bump || !icon?.activeInHierarchy) return;
    this.iconScale.set(icon.scale);
    const peak = new Vec3(this.iconScale.x * 1.28, this.iconScale.y * 1.28, this.iconScale.z);
    this.bump = tween(icon)
      .to(0.06, { scale: peak }, { easing: 'quadOut' })
      .to(0.08, { scale: this.iconScale }, { easing: 'backOut' })
      .call(() => { this.bump = null; })
      .start();
  }
}
