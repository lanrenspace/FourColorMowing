import { _decorator, Component, Node, Tween, tween, UIOpacity, Vec3 } from 'cc';
const { ccclass, property } = _decorator;

/**
 * 「四色割草 / CHROMATIC REAPER」Logo 动效，挂在 LogoRoot 上。
 *
 * 阶段一：爆发聚能入场（0 ~ 1.0s）
 *   0.00-0.45 白金外框 backOut 弹出并从 -60° 转正
 *   0.10-0.45 三色宝石 cubicIn 从外侧撞向中心，同时渐显
 *   0.45      撞击：LogoRoot 果冻微震 1.08 -> 0.96 -> 1.0（0.15s）
 *             刀光 expoOut 张开 0.6 -> 1.0 并渐显（0.4s），核心弹出
 *   0.50-0.90 标题淡入并上移归位
 * 阶段二：待机呼吸（1.0s 起，repeatForever）
 *   宝石 0 / 0.4 / 0.8s 错峰做 ±5px 正弦悬浮（周期 2.4s）
 *   核心 1.0 -> 1.06 -> 1.0 脉冲（周期 1.6s）
 *   刀光 0.98 <-> 1.03 呼吸缩放 + 透明度 200 <-> 255
 *
 * 最终位置 / 缩放 / 角度以节点在编辑器（或代码）中的摆放为准，首次播放前自动记录。
 * 节点没有 UIOpacity 时会自动添加。所有子节点均可为空。
 */
const INTRO = {
  frameDuration: 0.45, frameStartAngle: -60,
  gemDelay: 0.1, gemDuration: 0.35,
  impact: 0.45, jellyStep: 0.05,
  slashDuration: 0.4, slashStartScale: 0.6, coreDuration: 0.25,
  titleDelay: 0.5, titleDuration: 0.4,
  total: 1.0,
};
const IDLE = {
  gemDelays: [0, 0.4, 0.8], gemAmplitude: 5, gemPeriod: 2.4,
  corePeak: 1.06, corePeriod: 1.6,
  slashMin: 0.98, slashMax: 1.03, slashPeriod: 2.4, slashOpacityMin: 200,
};
/** 宝石节点就在中心时使用的默认飞入方向：上 / 左下 / 右下。 */
const DEFAULT_GEM_DIRS = [new Vec3(0, 1, 0), new Vec3(-0.866, -0.5, 0), new Vec3(0.866, -0.5, 0)];

interface Pose { position: Vec3; scale: Vec3; angle: number }

@ccclass('ChromaticLogoAnim')
export class ChromaticLogoAnim extends Component {
  @property({ type: Node, tooltip: '顶部红色宝石' }) gemRed: Node | null = null;
  @property({ type: Node, tooltip: '左下角绿色宝石' }) gemGreen: Node | null = null;
  @property({ type: Node, tooltip: '右下角蓝色宝石' }) gemBlue: Node | null = null;
  @property({ type: Node, tooltip: '中间立体白金镂空倒三角外框' }) triWhiteFrame: Node | null = null;
  @property({ type: Node, tooltip: '中心黑金核心小三角' }) triInnerCore: Node | null = null;
  @property({ type: Node, tooltip: '红绿蓝三色能量流光刀光' }) slashTrail: Node | null = null;
  @property({ type: Node, tooltip: '底部「四色割草 / CHROMATIC REAPER」文字组（可选）' }) titleGroup: Node | null = null;

  @property({ tooltip: '节点激活时自动播放入场动画' }) playOnEnable = true;
  @property({ tooltip: '宝石入场前向外偏移的距离（px）' }) gemFlyDistance = 100;
  @property({ tooltip: '标题入场前下移的距离（px）' }) titleDrop = 20;
  @property({ tooltip: '低特效：跳过所有动画，直接显示最终画面' }) reducedMotion = false;

  private readonly poses = new Map<Node, Pose>();
  private captured = false;

  onEnable(): void { if (this.playOnEnable) this.play(); }
  onDisable(): void { this.stop(); this.settle(); }
  onDestroy(): void { this.stop(); }

  /** 从头播放：入场 -> 自动衔接待机呼吸。 */
  play(): void {
    this.capture();
    this.stop();
    if (this.reducedMotion) { this.settle(); return; }
    this.applyStartPose();
    this.playIntro();
    this.scheduleOnce(this.startIdle, INTRO.total);
  }

  /** 切换低特效；激活状态下立即按新模式重播。 */
  setReducedMotion(value: boolean): void {
    if (value === this.reducedMotion) return;
    this.reducedMotion = value;
    if (this.enabledInHierarchy) this.play();
  }

  /** 运行时修改了子节点摆放后调用（需处于最终状态），重新记录目标姿态。 */
  recapture(): void {
    this.stop();
    this.poses.clear();
    this.captured = false;
    this.capture();
  }

  /** 停止全部动画（不复位）。 */
  stop(): void {
    this.unscheduleAllCallbacks();
    for (const node of this.allNodes()) {
      Tween.stopAllByTarget(node);
      const op = node.getComponent(UIOpacity);
      if (op) Tween.stopAllByTarget(op);
    }
  }

  // ---------- 阶段一：入场 ----------

  private applyStartPose(): void {
    this.node.setScale(this.pose(this.node).scale);
    const frame = this.triWhiteFrame, core = this.triInnerCore, slash = this.slashTrail, title = this.titleGroup;
    if (frame) {
      frame.setScale(this.scaled(frame, 0));
      frame.angle = this.pose(frame).angle + INTRO.frameStartAngle;
    }
    for (const [gem, index] of this.gemList()) {
      const out = Vec3.multiplyScalar(new Vec3(), this.gemDirection(gem, index), this.gemFlyDistance);
      gem.setPosition(Vec3.add(out, out, this.pose(gem).position));
      this.opacity(gem).opacity = 0;
    }
    if (core) core.setScale(this.scaled(core, 0));
    if (slash) {
      slash.setScale(this.scaled(slash, INTRO.slashStartScale));
      this.opacity(slash).opacity = 0;
    }
    if (title) {
      const p = this.pose(title).position;
      title.setPosition(p.x, p.y - this.titleDrop, p.z);
      this.opacity(title).opacity = 0;
    }
  }

  private playIntro(): void {
    const frame = this.triWhiteFrame, core = this.triInnerCore, slash = this.slashTrail, title = this.titleGroup;

    // 0.0 - 0.45s 外框弹跳放大并转正
    if (frame) {
      tween(frame)
        .to(INTRO.frameDuration, { scale: this.scaled(frame, 1), angle: this.pose(frame).angle }, { easing: 'backOut' })
        .start();
    }

    // 0.1 - 0.45s 宝石高速撞击归位
    for (const [gem] of this.gemList()) {
      tween(gem)
        .delay(INTRO.gemDelay)
        .to(INTRO.gemDuration, { position: this.pose(gem).position.clone() }, { easing: 'cubicIn' })
        .start();
      tween(this.opacity(gem))
        .delay(INTRO.gemDelay)
        .to(INTRO.gemDuration, { opacity: 255 }, { easing: 'quadOut' })
        .start();
    }

    // 0.45s 撞击瞬间：整体果冻微震
    tween(this.node)
      .delay(INTRO.impact)
      .to(INTRO.jellyStep, { scale: this.scaled(this.node, 1.08) }, { easing: 'quadOut' })
      .to(INTRO.jellyStep, { scale: this.scaled(this.node, 0.96) }, { easing: 'quadInOut' })
      .to(INTRO.jellyStep, { scale: this.scaled(this.node, 1) }, { easing: 'quadIn' })
      .start();

    // 0.45s 刀光张开渐显
    if (slash) {
      tween(slash)
        .delay(INTRO.impact)
        .to(INTRO.slashDuration, { scale: this.scaled(slash, 1) }, { easing: 'expoOut' })
        .start();
      tween(this.opacity(slash))
        .delay(INTRO.impact)
        .to(INTRO.slashDuration, { opacity: 255 }, { easing: 'expoOut' })
        .start();
    }

    // 0.45s 核心弹出
    if (core) {
      tween(core)
        .delay(INTRO.impact)
        .to(INTRO.coreDuration, { scale: this.scaled(core, 1) }, { easing: 'backOut' })
        .start();
    }

    // 0.5 - 0.9s 标题淡入上移
    if (title) {
      tween(title)
        .delay(INTRO.titleDelay)
        .to(INTRO.titleDuration, { position: this.pose(title).position.clone() }, { easing: 'sineOut' })
        .start();
      tween(this.opacity(title))
        .delay(INTRO.titleDelay)
        .to(INTRO.titleDuration, { opacity: 255 }, { easing: 'sineOut' })
        .start();
    }
  }

  // ---------- 阶段二：待机呼吸 ----------

  private readonly startIdle = (): void => {
    // 先精确落到最终姿态，保证与入场末帧无缝衔接。
    this.settle();
    const quarter = IDLE.gemPeriod / 4;

    // 宝石错峰正弦悬浮：0 -> +A -> 0 -> -A -> 0，sineOut/sineIn 拼出正弦曲线。
    for (const [gem, index] of this.gemList()) {
      const base = this.pose(gem).position;
      const up = new Vec3(base.x, base.y + IDLE.gemAmplitude, base.z);
      const down = new Vec3(base.x, base.y - IDLE.gemAmplitude, base.z);
      this.scheduleOnce(() => {
        tween(gem).repeatForever(
          tween<Node>()
            .to(quarter, { position: up.clone() }, { easing: 'sineOut' })
            .to(quarter, { position: base.clone() }, { easing: 'sineIn' })
            .to(quarter, { position: down.clone() }, { easing: 'sineOut' })
            .to(quarter, { position: base.clone() }, { easing: 'sineIn' }),
        ).start();
      }, IDLE.gemDelays[index] ?? 0);
    }

    // 核心微弱脉冲
    const core = this.triInnerCore;
    if (core) {
      const half = IDLE.corePeriod / 2;
      tween(core).repeatForever(
        tween<Node>()
          .to(half, { scale: this.scaled(core, IDLE.corePeak) }, { easing: 'sineInOut' })
          .to(half, { scale: this.scaled(core, 1) }, { easing: 'sineInOut' }),
      ).start();
    }

    // 刀光呼吸：收缩时变暗，张开时变亮
    const slash = this.slashTrail;
    if (slash) {
      const half = IDLE.slashPeriod / 2;
      tween(slash).repeatForever(
        tween<Node>()
          .to(half, { scale: this.scaled(slash, IDLE.slashMin) }, { easing: 'sineInOut' })
          .to(half, { scale: this.scaled(slash, IDLE.slashMax) }, { easing: 'sineInOut' }),
      ).start();
      tween(this.opacity(slash)).repeatForever(
        tween<UIOpacity>()
          .to(half, { opacity: IDLE.slashOpacityMin }, { easing: 'sineInOut' })
          .to(half, { opacity: 255 }, { easing: 'sineInOut' }),
      ).start();
    }
  };

  // ---------- 工具 ----------

  /** 直接摆到最终画面（低特效、禁用时使用）。 */
  private settle(): void {
    if (!this.captured) return;
    for (const node of this.allNodes()) {
      const p = this.pose(node);
      node.setPosition(p.position);
      node.setScale(p.scale);
      node.angle = p.angle;
      if (node !== this.node) {
        const op = node.getComponent(UIOpacity);
        if (op) op.opacity = 255;
      }
    }
  }

  private capture(): void {
    if (this.captured) return;
    this.captured = true;
    for (const node of this.allNodes()) this.pose(node);
  }

  private pose(node: Node): Pose {
    let p = this.poses.get(node);
    if (!p) {
      p = { position: node.position.clone(), scale: node.scale.clone(), angle: node.angle };
      this.poses.set(node, p);
    }
    return p;
  }

  private scaled(node: Node, k: number): Vec3 {
    return Vec3.multiplyScalar(new Vec3(), this.pose(node).scale, k);
  }

  private opacity(node: Node): UIOpacity {
    return node.getComponent(UIOpacity) || node.addComponent(UIOpacity);
  }

  /** 宝石飞入方向：由 LogoRoot 中心指向宝石最终位置。 */
  private gemDirection(gem: Node, index: number): Vec3 {
    const p = this.pose(gem).position;
    const dir = new Vec3(p.x, p.y, 0);
    return dir.lengthSqr() > 1 ? dir.normalize() : DEFAULT_GEM_DIRS[index].clone();
  }

  private gemList(): [Node, number][] {
    const list: [Node, number][] = [];
    [this.gemRed, this.gemGreen, this.gemBlue].forEach((gem, index) => { if (gem) list.push([gem, index]); });
    return list;
  }

  private allNodes(): Node[] {
    return [this.node, this.gemRed, this.gemGreen, this.gemBlue, this.triWhiteFrame, this.triInnerCore, this.slashTrail, this.titleGroup]
      .filter((node): node is Node => !!node);
  }
}
