# 战斗 HUD 局部优化 · 扇形轮盘

> 本文是首轮布局记录。用户后续要求进一步贴合参考图，最新顶部铭牌比例及材质以[HUD视觉精修](12-battle-hud-visual-polish.md)为准；本文保留旧尺寸与截图。

## 修改边界

依据用户两张参考图，只修改右下攻击/技能、顶部波次/击杀及右上按钮、指定常驻提示。**左上血条/RGB/金币、左下摇杆、中央战场节点不变。**

项目不存在战斗 HUD Prefab，实际 UI 由 `assets/scripts/ui/GameView.ts` 创建。沿用既有结构，不凭空引入 Prefab 或迁移场景。仅修改以下源码/测试：

- `assets/scripts/core/controls.ts`：同一套绘制与输入坐标、圆形/胶囊命中、击杀显示比率。
- `assets/scripts/ui/GameView.ts`：局部呈现、冷却、锁定点击反馈、进度 Sprite 直引。
- `tests/controls.test.ts`：尺寸、间距、安全区和 fillRange 边界回归。

`FourColorGame.ts` 无需改路径：它原本就调用 `combatLayout(...).attack` 命中普攻，并转交 `GameView.click` 处理技能/切换。核心模拟、场景和 3D 呈现均未修改。

## 布局与样式（1280×720 设计坐标）

- 普攻 115×115；右边距60、底边距55。设备右安全区大于60时仅将右侧操作整体左移，不牺牲安全区。删除普攻底部副标题。
- 炸弹/波 75×75，以普攻中心为圆心、半径135，约135°/170°扇形排列。炸弹由约130°微调至135°，使按钮命中圈与上方胶囊保持间隔。两技能之间也无交叠。
- 未解锁按钮压暗，保留技能名并绘制小锁；删除下方解锁文案。点击显示两秒就地提示，不消耗金币、不解锁技能、不扣冷却。
- 模式开关110×34，距普攻顶部24；半透明深底、1.5霓虹描边和小圆点。自动显示青色「自动开火」，手动显示橙黄「手动瞄准」。胶囊透明角不响应点击。
- 顶部战术面板240×58，水平居中、距顶16；22号加粗波次、下方6px进度条与14号击杀数。右上仅保留商店/暂停，水平排列、距顶20、通常右边距24；设备安全区更大时适配左移。
- 删除中上方「自动接敌 → 进入射程开火」及其同位置的状态变体。保留既有短时新手/里程碑和Boss危险反馈，不修改战场逻辑。

## 节点与刷新

新增的实际进度节点：`ProceduralGame/UIArtwork/BattleWaveProgress/KillFill`。由构造函数创建并持有 `killProgress` 直接引用，不依赖易失的字符串查找或图标池索引。

使用 Cocos `Sprite.Type.FILLED` / `FillType.HORIZONTAL`，每次HUD刷新设置：

```ts
killProgress.fillRange = killFillRange(game.run.waveKills, game.killQuota);
```

正常结果即当前击杀/总配额，限制0–1并保护0配额/非有限值。换波归零，商店/暂停遮罩时隐藏，关闭弹窗恢复。内置白纹理的 SpriteFrame 关闭动态合图，避免内存纹理被当作DOM图片提交而引发 `texSubImage2D` 错误。没有增加新美术或改动已有资源 UUID。

## 实际 Creator 截图

![自动模式及未解锁技能](hud-fan-review/auto.png)

![手动模式](hud-fan-review/manual.png)

![真实技能击杀与进度条刷新](hud-fan-review/kill-progress.png)

[锁定点击提示](hud-fan-review/locked-hint.png) · [冷却状态](hud-fan-review/cooldown.png) · [最大右安全区](hud-fan-review/safe-area.png)

## 新版普攻按钮

战斗界面不再显示独立的「自动开火／手动瞄准」开关。默认自动索敌；按住普攻切到橙红瞄准状态，拖动接管弹道，松手回到青色自动状态。未拖动时，普攻仍辅助瞄准射程内最近目标；支持双指移动与瞄准，原攻速和 360 射程不变。

五张正式纹理由切图脚本从 `ui/攻击按钮` 导入。方向环的指针原始朝向为右上 45°，组装时减去 45°，使它与指尖拖动方向一致。[切图脚本](../../tools/prepare-attack-button.ps1)

## 验证

- `npm run check`：74项玩法/存档/音频/控制/布局测试、6项微信配置、TypeScript及15脚本工程检查通过；最后描边微调后类型检查再次通过。
- Creator实际浏览器输入：自动/手动切换、胶囊间隔/透明角防误触、普攻点按、两指移动+长按、松手/取消、未解锁提示/过期、炸弹/波释放、冷却内重复点击被拒、右上商店/暂停可用。
- 实际释放波击杀敌人，验证 `killProgress.fillRange === 1 / killQuota`；另用内存UI状态验证0、满条、换波归零和弹窗隐藏，不将UI状态夹具当作真实清波证明。检查结束无未处理脚本异常，独立测试浏览器已关闭。
- 修改前后源码 SHA-256 对比：左上绘制、金币绘制、摇杆绘制完全相同；完整 `FourColorGame.ts`、`WorldView3D.ts`、`Main.scene`、`simulation.ts` 完全相同。存档/伤害/经济不变。
- Creator 3.8.8 微信导出成功：90文件 / 4,726,109字节，49 JSON解析、13 JS语法通过；主包约1.74 MiB、分包合计约2.77 MiB。包中有 `BattleWaveProgress/KillFill`，没有 `qaWave` 发布入口，原AppID/音频修复保留。未上传发布。
- OhMyGame `game_use` 无Web dev脚本，使用现有Creator预览/CDP操作，不新建Web替代工程。
- **待验收：**微信模拟器/手机实际运行、触摸舒适度、真机安全区与字体、性能和可听音频。桌面触控模拟不是手机验收。
