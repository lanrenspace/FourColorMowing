# 《四色割草》模块化产品与设计说明

> 当前事实以工程源码和自动测试为准；原始策划《四色割草-策划书.md》是愿景/历史建议，不代表已交付内容。每份模块文档在开头标注状态。

## 模块目录

| 文档 | 范围 | 当前状态 |
|---|---|---|
| [01 产品与范围](01-product-scope.md) | 平台、循环、版本边界、体验目标 | 两章各70波已实现；新版实机待验收 |
| [02 战斗与射程](02-combat-and-range.md) | 自动瞄准、接敌、单位行为、伤害、技能 | 主角有限射程、敌人全场攻击；已进入回归测试 |
| [03 成长、经济与存档](03-progression-and-save.md) | 临时/永久成长、转生、检查点、结算 | 连续波次、随机商店、SaveData v4 与 v1/v2/v3 迁移 |
| [04 视觉、操作与音频](04-presentation-and-audio.md) | UI、美术、控制、音效和音乐 | UI/低模3D已实现；程序化音频已接入，真机听感待验 |
| [05 微信平台与构建](05-platform-and-build.md) | Creator、微信存储、构建、验收边界 | 有本地导出流程；新版手机验收未完成 |
| [06 原策划差异与未实现](06-original-plan-and-gaps.md) | 原稿对照、明确未实现范围、后续建议 | 差异清单 |
| [07 后续版本路线图](07-version-roadmap.md) | 稳定性、体验、平衡、内容、章节与长期成长 | v0.6远征与构筑源码已实现；微信/真机待验收 |
| [08 v0.2–v0.4开发记录](08-v02-v04-implementation.md) | 历史设置、教学、统计、扇形敌人与Boss记录 | 历史版本，手机新增功能待验收 |
| [09 v0.6远征与构筑](09-v06-expedition-and-builds.md) | 装备、符咒、天赋、70波、迁移与数值证据 | 规则和本地构建完成，真机待验收 |
| [10 晶核遗迹 UI 正式接入](10-ui-production-integration.md) | 全页 UI、大普攻、自动/手动、多指输入与生产美术 | Cocos 预览/回归/微信导出通过，真机待验 |
| [11 战斗 HUD 扇形布局](11-battle-hud-fan.md) | 局部布局、命中、冷却与击杀进度 | 首轮布局记录 |
| [12 战斗 HUD 视觉精修](12-battle-hud-visual-polish.md) | 参考图对齐、蓝钢铭牌、厚金环、柔光胶囊与前后对照 | 材质精修记录 |
| [13 手机双侧拇指布局](13-mobile-thumb-layout.md) | 独立安全边、窗口像素尺寸、多比例截图与输入验证 | 当前布局，Creator/微信导出通过，真机待验 |

## 状态用语

- **已实现**：源码中存在对应逻辑/资源；不等同于手机验收。
- **自动测试通过**：确定性单元/模拟测试覆盖了相应规则；不等同于完整玩法已平衡。
- **待真机验收**：缺微信工具新版运行或实体设备观察。
- **未实现**：原策划有此方向，但当前版本无可玩实现；不应作为现有功能宣传。

## 工程事实索引

- 战斗规则：`assets/scripts/core/{balance,chapters,color,simulation}.ts`
- 章节与迁移测试：`tests/chapters.test.ts`
- 局内/局外成长与数据验证：`assets/scripts/core/progression.ts`
- 存档与本机平台适配：`assets/scripts/core/save.ts`、`assets/scripts/platform/WeChatPlatform.ts`
- Cocos入口/输入/音频协调：`assets/scripts/FourColorGame.ts`、`assets/scripts/audio/FourColorAudio.ts`
- 3D战场、2D UI：`assets/scripts/presentation/WorldView3D.ts`、`assets/scripts/ui/GameView.ts`
- 波次、射程、音频事件测试：`tests/combat.test.ts`、`tests/range.test.ts`
- 构建和设备验收边界：`docs/WECHAT.md`、`docs/VERIFICATION.md`

## 规则与呈现边界

`core/`不依赖Cocos、微信或DOM，拥有战斗、构筑、经济、奖励及检查点规则。`FourColorGame`负责引擎生命周期、输入、音频事件和保存。`WorldView3D`与`GameView`呈现状态并转发操作。SaveData v1/v2/v3 经测试可迁移到 v4，保留原存档键，先备份后写入。
