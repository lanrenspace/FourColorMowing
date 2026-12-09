# 微信构建与验收

## 手机自适应操作（2026-12-08，当前包）

`build/wechatgame`已更新双侧安全边/窗口像素目标尺寸版本：90文件/4,733,500字节，49 JSON/13 JS通过，主包约1.74MiB、分包合计约2.77MiB。AppID/存档/音频修复保留，未清数据、上传或发布。Creator六种窗口比例与双指、技能、弹窗、后台/旋转清输入检查通过；并非真机结论。

重新编译同一微信工程、保留旧数据，请重点确认：左右刘海旋转、安全边距、普攻/技能/开关的实际大小、双指握持舒适度、上方原生胶囊/附加图标避让和回前台。若微信胶囊挤占顶部，按钮会自动下移，不再连带右下内缩。[多屏截图与说明](design/13-mobile-thumb-layout.md)。

## HUD 视觉精修（2026-12-08，前轮包）

当前 `build/wechatgame` 为蓝钢铭牌/厚金环/柔光胶囊精修版：90文件/4,730,133字节，49 JSON/13 JS通过，主包约1.74 MiB、分包合计约2.77 MiB。原AppID/存档保留。Creator预览已验证新版画面及攻击/技能/切换/击杀进度，未上传发布；手机视觉、触控/安全区/性能和音频需重新编译后验收。[本轮对照截图](design/12-battle-hud-visual-polish.md)。

## 战斗 HUD 扇形局部优化（2026-12-08，上一包）

`build/wechatgame`已重建为本轮局部HUD版：90文件/4,726,109字节，49 JSON、13 JS通过，主包约1.74 MiB、分包合计约2.77 MiB。原AppID、存档与备份键保持，未清数据/上传/发布。Creator预览已验证攻击、锁定提示、冷却、进度刷新和右上按钮；微信工具/真机须重新编译后验收。见[本轮HUD记录](design/11-battle-hud-fan.md)。

## 新版 UI 正式接入（2026-12-08，上一包）

Creator 3.8.8 导出 `build/wechatgame`：90 文件 / 4,723,448 字节，49 个 JSON 和13 个 JS 静态验证通过。主包约1.74 MiB，internal约0.22 MiB、resources约2.43 MiB、main约0.12 MiB，分包合计约2.77 MiB。保留原 AppID、横屏、分包及音频 `Array.from(Set)` 修复；新遗迹背景/普攻图标已登记于 resources，发布脚本不含 PREVIEW 的 `qaWave` 入口。

本次没有上传发布，也没有把设备存档清空。请用同一微信工程重新编译，保留原数据复测：大普攻/切换模式、两指走位开火、进出商店/暂停后无残留攻击、字体与胶囊安全区、试听音效及切后台恢复。Creator 桌面预览与包体检查已通过，**微信工具实际运行和真机验收未完成**。详见 [正式 UI 接入记录](design/10-ui-production-integration.md)。

## 连续波次更新（历史包）

Creator 3.8.8 已重新导出 `build/wechatgame`。导出时共 86 个文件、4,091,088 字节，主包 1.74 MiB，分包合计 2.16 MiB。导出使用现有本机配置，并核对微信小游戏入口、横屏和资源分包。导出目录已在微信开发者工具中打开，设备端运行验收仍待完成。

## v0.6 远征与构筑（历史构建）

该版由 Creator 3.8.8 导出：两章各70波、装备/符咒/天赋和v1/v2→v3迁移。86个文件，合计4,090,255字节；主包约1.74 MiB，分包合计约2.16 MiB。已在Creator预览中查看大厅、构筑页、装备点击更新及70波结算布局；微信开发者工具与手机尚未重编/验收。请保留原存档测试迁移，不清缓存，不上传或发布。

## v0.5 构建（历史记录）

当前 `build/wechatgame` 是 v0.5.0 构建：两个15波章节、章节选择、首通解锁和v1→v2迁移已包含。最近一次 Creator 3.8.8 导出静态统计：主包约1.74 MiB，`internal`约0.22 MiB，`resources`约1.83 MiB，`main`约0.09 MiB，分包合计约2.15 MiB。微信开发者工具需重新编译此目录后再做章节/存档/音频/触控/性能验收；不上传、不发布。



## v0.4.0当前包

用户确认v0.1.1真机可用；当前新增设置、教学、统计、扇形敌人与Boss，需重新设备验收。49项玩法测试+6项配置测试通过。最终导出86文件共4,060,195字节；主包1.74 MiB、子包合计2.13 MiB。使用 `build/wechatgame`，不要用历史ZIP；详情见[本轮复测清单](design/08-v02-v04-implementation.md)。未上传微信版本。

下方为历史版本记录。

## 当前真机反馈修订包

当前 `build/wechatgame` 已包含微信原生音效池/静音开关处理、敌人全场攻击恢复及打击动画。86文件、4,050,428字节；主包1.74 MiB、子包合计2.12 MiB。42项玩法测试和6项AppID测试通过。请重新编译此目录再真机测试；之前分包版本的数字保留在下方作为历史。重点检查首次触摸后发射/命中/技能声音、切后台不残留声音，以及敌人远距离攻击和受击动画。若仍无声，请提供控制台 `[FourColorAudio]` 错误及手机系统/媒体音量状态。尚未证明此次手机音频问题已经解决。

## 最新微信分包导出（Creator 3.8.8）

针对微信工具报出的 `source size 5363KB exceed max limit 4MB`，已按微信小游戏主包上限启用 Asset Bundle 分包，并重建到 **`build/wechatgame`**。主包（排除已登记子包）静态文件合计 **1,823,926 字节（1.74 MiB）**；资源包 **1,922,001 字节（1.83 MiB）**，`internal` 0.22 MiB、`main` 0.07 MiB；分包合计约 **2.12 MiB**，整个导出目录86个文件、**4,046,688 字节（3.86 MiB）**。这项拆分是回应4 MiB主包错误的正确方向。

配置在 Creator 3.8 的 **项目设置 → Bundle 配置 → Default Config → Mini Game** 中，取消 Uniform Config，只将 **WeChat Mini Game → Compression Type** 设为 **Mini Game Subpackage**。项目源配置保存在 `settings/v2/packages/builder.json`；`assets/resources.meta` 继续指向 `default` 配置。构建发布参数中的 `mainBundleCompressionType` 也设为 `subpackage`。构建脚本会检查 `game.json` 已登记 `resources` 子包、主包不超过4 MiB、分包合计不超过30 MiB；漏掉 resources 分包会直接报错，而不会误报成功。

Creator导出成功不替代微信平台最终测量。微信开发者工具当前打开的 `wechatgame` 工程树已显示 `subpackages/internal`、`subpackages/main`、`subpackages/resources`；按 `Ctrl+R` 重新编译/刷新后，模拟器能显示原有第6波结算页，Problems 面板为0项。**这只验证开发者工具内的模拟器；没有重新点击“真机调试”、没有上传包，也没有在手机上运行**，所以手机端主包测量、实际子包加载与运行效果仍需用户重试确认。先前模态框记录的是14:06时旧输出的5363KB失败。请在当前工程点击“真机调试”复测；不要清除数据缓存或存档。当前AppID与本机配置匹配；没有上传或发布。

旧 `releases/FourColorMowing-wechat-preview.zip` 与下文更早规格均为历史记录，**不可用于本次包体问题验收或分发**。

## 此前导出记录（已过期）

以下规格和文件数记载的是更早导出；以本节最新构建的主包/子包统计为准。


## 已导出测试包

本机 Creator 3.8.8 已实际完成微信小游戏构建：

- 导入目录：`E:\FourColorMowing\build\wechatgame`。
- 压缩包：`releases/FourColorMowing-wechat-preview.zip`，解压后导入其中的 `wechatgame` 文件夹。
- 初次导出使用 `touristappid`；用户现已在微信开发者工具中导入并配置自己的AppID，已保存至 `config/wechat.local.json`。当前 `compileType` 为 `game`，方向 `landscape`。旧ZIP仍是当时的游客测试包，不含本机AppID。
- 当前版本包含3D、2D、Graphics、UI及传统渲染管线，47个文件、2,711,648字节（约2.59 MiB），不是微信上传后的平台测量值。
- 自有Logo位于 `build-templates/wechatgame/prism-splash.png`，加载模板会复制进导出目录。
- 当前新版已构建；微信工具仍展示旧版缓存，**未完成新版微信运行或真机验收**。旧ZIP不是本次3D版本，不要用其验收。

打开微信开发者工具 → 选择小游戏/导入项目 → 目录选上面的 `wechatgame` → 如支持游客/测试模式则尝试使用；若提示 AppID 无效或不支持游客小游戏，请在导入页填自己的小游戏 AppID。不要新建空项目覆盖这些文件，也不要改成小程序项目。导入后点击编译。真机预览、上传需要自己的小游戏 AppID和相应权限。

## 前置条件

- Cocos Creator **3.8.8** 与本项目引擎版本一致。
- 微信开发者工具：首次手动打开并由用户登录。
- 用户自己的小游戏 AppID。代理不代填凭据、不代登录、不上传审核。
- 此目录是 Creator 工程；微信工具应打开 Creator **导出目录**，不能直接打开源码根目录。

## Creator 界面构建（首次推荐）

1. 导入本项目根目录，等待编译完成。
2. 打开 `assets/scenes/Main.scene`，运行预览。
3. 打开构建面板并新建微信小游戏任务（该机器的新版发布界面与旧文档菜单不同；也可直接用下方已验证的命令行方式）。
4. 勾选 Main 场景并设为开始场景，设备方向设为 `landscape`。
5. 填入自己的 AppID。保留3D、2D、Graphics、Label、UI与传统渲染管线，不需要物理模块。
6. 确认 Creator 3.8 项目设置 → Bundle 配置 → Default Config → Mini Game 里 `WeChat Mini Game` 的 Compression Type 为 `Mini Game Subpackage`；构建发布面板的主包压缩类型也为小游戏分包。项目已保存对应配置，脚本会在导出后验证主包与子包。
7. 调试时可打开 Debug；交付配置使用 `debug: false` 和资源MD5缓存标识。
8. 构建结束后，用微信工具打开 `build/wechatgame`（若任务输出名不同，以面板实际目录为准）。
9. 微信工具重新编译后先核对主包低于4 MiB、`resources`/`internal`/`main` 子包齐全，再进行真机预览。当前Creator导出主包1.74 MiB、总分包约2.12 MiB；微信开发者工具显示的实测包体和分包加载结果为最终验收依据。

若开发者工具仍显示旧UI：在“工具 → 清除缓存”中只清文件/编译缓存，**不要清数据缓存或存档**，然后重新编译。可在“设置 → 安全设置”开启服务端口，供官方CLI打开项目与读取工具状态；小游戏Canvas不能按普通小程序控件树自动化。

## 本机AppID与一键重建

已从微信开发者工具修改过的 `build/wechatgame/project.config.json` 保存AppID和本机Creator路径到 **`config/wechat.local.json`**。该文件在构建输出目录外，并加入`.gitignore`，不会被清理`build/`或重新打包删除。没有保存任何API Key。

现在直接运行：

```powershell
npm run wechat:check  # 只检查来源和模式，不构建、不显示完整AppID
npm run build:wechat  # 自动读取本地AppID及Creator路径
```

读取优先级：`WECHAT_APPID`环境变量 → `config/wechat.local.json` → 已有导出项目的有效AppID；构建开始前持久化，避免输出重建后丢失。`--preview`仅在确实没有有效AppID时允许游客回退，已有AppID绝不会因此改成游客。

以后在微信工具里换了AppID，先运行 `npm run wechat:save`，会**显式从导出项目重新导入**，再打包。也可手动修改本地配置或设置环境变量；环境变量优先。损坏/无效配置会停止，不会静默游客覆盖。自定义配置字段会保留。

本保护适用于项目的打包脚本。若直接使用Creator图形构建面板，需要将相同AppID填进该面板；不要使用空AppID模板覆盖本地导出。不要把本机配置和旧ZIP一起当作公开发布资产。

## 命令行构建

```powershell
npm ci
$env:COCOS_CREATOR_PATH = 'C:\你的路径\CocosCreator.exe'
$env:WECHAT_APPID = 'wx你的16位AppID'
npm run build:wechat
```

`tools/build-wechat.cjs` 使用 `configPath` 调用 Creator，并接受官方成功退出码36（或0）。它检查 `game.js` / `game.json` / `project.config.json`、AppID、小游戏类型和横屏配置，并移除父进程可能遗留的 `ELECTRON_RUN_AS_NODE` 环境变量，避免把Creator误当Node运行。

没有正式AppID时，可明确选择本地测试构建（不会用于上传）：

```powershell
$env:COCOS_CREATOR_PATH = 'C:\ProgramData\cocos\editors\Creator\3.8.8\CocosCreator.exe'
npm run build:wechat -- --preview
```

这会读取 `config/build-wechat-preview.json`。仅没有有效AppID时使用 `touristappid`；已有本地AppID时仍使用自己的AppID，输出到同一 `build/wechatgame` 目录。正常重建不再要求每次手动设置环境变量。首次导入或 Creator 补丁差异导致构建参数变动时，优先使用构建面板导出的配置对照 `config/build-wechat.json`，不要把静态工程检查当作真正导出。

## 实机验收清单

### 启动、布局与操作
- [ ] 资源导入后无 Missing Script，主菜单文字/色块完整。
- [ ] 16:9、较宽横屏手机上UI不被刘海/胶囊遮挡，文字能读清。
- [ ] 左摇杆与右技能可同时多点触摸，松手立即停，触摸取消不持续走位。
- [ ] 战场拖动不会误按购买/下一波，按钮松手才触发，移动超过阈值取消点击。
- [ ] 炸弹/波购买后可以释放；倒计时与击中反馈一致。
- [ ] 黑色弹道有亮描边，R/G/B/K文字辅助识别。

### 闭环与数据
- [ ] 依次打过前5波，波间转生一次只加5点。
- [ ] 分配永久属性后新局明显改变配色/伤害。
- [ ] 死亡清掉局内钱、技能/临时属性，但保留局外点数与成长。
- [ ] 章节选择：残响回廊默认开放，折光庭院首通解锁；检查点存在时不可换章。
- [ ] v1旧档迁移后永久成长、旧金币、波前检查点保留；迁移失败不覆盖原键。
- [ ] 两章首通额外点数只发一次，重复通关不重复首通奖励。
- [ ] 第15波Boss击杀只结算一次；商店购买后杀掉进程重开，恢复已购买状态；战斗中杀进程，只恢复本波之前的钱。
- [ ] 损坏/较新版本存档不会自动覆盖；有效备份恢复是显式操作。
- [ ] 存储失败时显示提示，不能假装已保存。

### 中断、性能与难度
- [ ] 来电/切后台/锁屏后返回保持暂停，无时间补算导致的突然死亡。
- [ ] 重复进入/离开主场景不残留事件监听。
- [ ] 手机真机统计普通战斗与技能爆发帧耗；当前没有测量报告，不预先承诺60fps。
- [ ] 重点评估6–8波是否需要永久成长、前期是否太轻松、重复前5波是否无聊。
- [ ] 多次连续试玩检查1–15波成长曲线，而非只看独立波次模拟。

## 平台API范围

只使用 `wx.getStorageSync` / `wx.setStorageSync`、`wx.onHide/onShow`及窗口/胶囊信息。无云服务、无支付、无广告、无登录要求。平台API存在检测放在适配层，核心规则不调用微信接口。

## 参考

- [Cocos 3.8 微信小游戏发布](https://docs.cocos.com/creator/3.8/manual/en/editor/publish/publish-wechatgame.html)
- [Cocos 3.8 命令行构建与退出码](https://docs.cocos.com/creator/3.8/manual/zh/editor/publish/publish-in-command-line.html)
