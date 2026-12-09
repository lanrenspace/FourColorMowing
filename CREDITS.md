# 美术与字体来源

## 启动标题字体

- 字体：ZCOOL XiaoWei（站酷小薇体），Google Fonts。
- 字体页面：https://fonts.google.com/specimen/ZCOOL+XiaoWei
- 官方源：https://github.com/google/fonts/tree/main/ofl/zcoolxiaowei
- 许可：SIL Open Font License 1.1，见 tools/fonts/OFL-ZCOOLXiaoWei.txt。
- tools/fonts/ZCOOLXiaoWei-Title.ttf 是 Google Fonts 提供的“四色割草”四字子集，仅由 tools/prepare-prism-art.ps1 在制作启动图时使用。字体不作为运行资源打包；运行界面仍使用系统中文字体。
- 启动图中的中文用真实字体排版，不使用模型生成文字。中文以 Unicode 转义传入绘制代码，避免 Windows PowerShell 5 的脚本编码差异。

## 晶核与UI图标

当前启动与大厅晶核主视觉来自用户提供的Logo。原图保存在 docs/art/source/user-prism-logo.jpg，经过缩放和暗背景边缘渐隐后导入 assets/resources/art/logo.png。标题由真实字体排版为 title.png；启动图通过同一脚本重建。

其余独立颜色、货币、技能图标由用户授权的 Banana 2 连接生成并在本项目中处理；源图保留在 .ohmygame/media/generated/，实际运行资源位于 assets/resources/art/。

## 晶核遗迹新增生产图（2026-12-08）

- Banana 2.1（`gemini-nano-banana-2.1`）生成的遗迹门背景与白瓷晶矢，源图保存在项目媒体生成历史与 `docs/design/ui-prototype/art/`。
- 正式运行：`assets/resources/art/prism-gate.jpg`（背景）、`assets/resources/art/icons/attack.png`（缩放/暗部透明处理的 192×192 普攻图标）。由 Cocos resources 导入、随微信 resources 分包打包；没有运行时模型调用。
- 原型页面不是游戏替代品；正式 UI 使用系统 Label 与自绘组件。

## 程序化音频

- `assets/resources/audio/*.wav` 由项目内 `tools/generate-audio.py` 使用Python标准库合成；运行 `npm run audio:generate` 可重建。无第三方采样素材、生成模型音频或运行时依赖。
- WAV为22.05kHz、16-bit、mono；配乐和效果音均由本项目波形定义生成。混音、响度与微信/手机兼容仍需设备验收。

