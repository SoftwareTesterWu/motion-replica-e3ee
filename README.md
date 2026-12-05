# Remotion 复刻：剪视频过程 motion（片段 e3ee409a）

用 Remotion 纯代码复刻一段 30 秒手绘风"剪视频过程"界面动画。无外部素材，全部用 CSS/emoji 自绘。

## 参考视频事实（抽帧分析）

| 项 | 值 | 来源 |
|---|---|---|
| 时长 | 30.0s（900 帧 @30fps） | ffprobe 实测 |
| 分辨率 | 1280×720 | ffprobe 实测 |
| 编码 | H.264，~482 kbps | ffprobe 实测 |
| 风格 | 手绘线稿 + 米色纸底，无实拍 | 抽帧 |

**叙事节点**（秒）：0–2 开场文件名打字机 → 2–4 界面展开 → 4–6 转场标签 → 6–8 文字标签（前方高能）→ 8–10 高潮（红怪物长手臂拉饱和度到 198%）→ 10–12 收手回落 → 12–14 导出渲染 → 14–30 迪斯科成片 + Opus 便签。

**调色板**：纸底 `#F5F1E8` / 线条 `#3A3A3A` / 珊瑚红怪物 `#E06A5A` / 青绿 `#5BB8A8` / 紫 `#6B5B95` / 黄 `#F4D03F`。

## 运行与渲染

代码在 `remotion/` 子目录，命令都在那里跑：

```bash
cd remotion
npm install          # 安装依赖
npm run dev          # 打开 Remotion Studio 预览
npm run still        # 出单帧（第 270 帧 = 9s 高潮）
npm run render       # 渲染全片到 remotion/out/replica.mp4（--concurrency=1）
npm run typecheck    # 类型检查
```

渲染命令等价于：
```bash
cd remotion
npx remotion render Replica --concurrency=1 out/replica.mp4
npx remotion still Replica out/frame.png --frame=270
```

## 组件结构

- `remotion/src/Replica.tsx` — 主组件，按叙事阶段拆成子组件：`BrowserBar`（顶部窗口栏+时间码）、`LeftPanel`（素材/转场/文字三标签）、`PhonePreview`（手机预览四场景）、`RightPanel`（调整滑块）、`Timeline`（时间轴+BGM波形+播放头）、`Monster`（红怪物+高潮手臂）、`StickyNote`（结尾便签）。
- `remotion/src/Root.tsx` — Composition 注册（900 帧 / 30fps / 1280×720）。

## 动效豁免说明

本项目为**复刻单条参考动画**，画面全部由代码自绘（CSS + emoji），不调用 `动效库索引` 镜头卡。理由：动效库索引服务口播/解说片的镜头卡选配（talkcraft/341/OpenMotion），本片是逐帧还原一段既有界面的确定性动画，每个元素的位置/时机都来自参考帧测量，不适用"从库里选卡再搭"的流程。故按项目规则记为**动效豁免：复刻参考片逐帧还原，代码自绘**。

## 凭证隔离

`.gitignore` 已排除 `analysis/`（含签名视频地址与抽帧原图）、`out/`、`node_modules/`。绑定凭证（Bearer token）只在调用 motionface API 时一次性使用，不写入任何文件、不进 commit、不打印日志。
