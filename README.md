## ScreenFlow：纯前端 Web 录屏器（React + Tailwind，Vercel）

一个纯前端的网页录屏工具。支持录制浏览器标签页、应用窗口或整个屏幕，可选麦克风与系统音频。提供定时自动停止、多语言（中/英/日/韩，IP 自动选择，默认英文）、明暗主题切换。部署到 Vercel。Google AdSense 脚本注入在文档 `<head>`。

### 核心功能
- **录制来源**：当前标签页、应用窗口、全屏（基于 `getDisplayMedia` 选择器）
- **音频**：系统音频（标签/系统，受浏览器限制）与可选麦克风
- **控制**：开始/停止，暂停/继续，倒计时显示，定时自动停止
- **输出**：WebM（VP9/Opus）本地下载；可选前端 MP4 转码（默认关闭）
- **国际化**：英文/中文/日本语/한국어；默认英文；基于 IP 自动选择，回退到浏览器语言
- **主题**：明/暗主题切换（Tailwind `dark` 类）
- **部署**：静态构建部署到 Vercel
- **变现**：在 `<head>` 注入 Google AdSense 脚本

---

## 技术栈
- **应用**：React 18 + TypeScript，Vite（SPA）
- **UI**：Tailwind CSS
- **状态**：Zustand（轻量全局状态）
- **i18n**：i18next + react-i18next
- **图标**：Heroicons（可选）
- **可选**：ffmpeg.wasm（本地转码，因 COEP/AdSense 冲突默认关闭）

---

## 权限与浏览器支持
- `getDisplayMedia` 需要 **HTTPS**（Vercel 默认提供）
- **Chrome / Edge**：支持最佳
- **Firefox**：屏幕采集可用；系统音频有限制
- **Safari（macOS 17+）**：屏幕采集部分可用；系统音频受限；iOS Safari 不支持
- 录制源由用户通过原生选择器显式选择（Web 无法绕过用户交互预选某窗口）

---

## 架构概览
- `src/features/recorder`：采集与录制逻辑（流、MediaRecorder）
- `src/features/i18n`：语言初始化，IP 检测与 `navigator.language` 回退
- `src/features/theme`：主题持久化与切换
- `src/components`：UI 组件（来源选择、定时器、控制条）
- `public/locales/{en,zh,ja,ko}/common.json`：翻译文件
- `src/utils`：工具方法（文件保存、地理/IP、时间）

---

## 目录结构
```
src/
  app/
    App.tsx
    routes.ts
  components/
    Controls.tsx
    SourcePicker.tsx
    TimerInput.tsx
    LanguageSwitcher.tsx
    ThemeToggle.tsx
    Notice.tsx
  features/
    recorder/
      createRecorderStore.ts
      getDisplayStream.ts
      mixAudio.ts
      download.ts
    i18n/
      i18n.ts
      language.ts
    theme/
      theme.ts
  hooks/
    useCountdown.ts
  styles/
    index.css
  utils/
    geo.ts
    format.ts
public/
  locales/
    en/common.json
    zh/common.json
    ja/common.json
    ko/common.json
index.html
```
 
---

## UI/UX 流程
- **首页**：显眼的开始按钮、来源选择提示、法律/隐私声明
- **控制**：开始 → 暂停/继续 → 停止；麦克风开关；系统音频开关（若可用）；时长限制输入
- **计时**：可选录制时长；显示倒计时；到点自动停止
- **录制后**：自动下载；显示文件大小与时长
- **语言/主题**：右上角切换；首次自动选择语言

---

## 录制设计

### 屏幕捕获
- 使用 `navigator.mediaDevices.getDisplayMedia({ video, audio })`
- 由浏览器原生选择器让用户选择录制来源
- Chrome 可选项：`preferCurrentTab`、`surfaceSwitching`、`selfBrowserSurface`、`systemAudio`（视支持情况）

```ts
async function getDisplayStream(opts: { withSystemAudio: boolean }) {
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: {
      frameRate: 30, // UI 可调帧率
    },
    audio: opts.withSystemAudio, // 受支持时可采集标签/系统音频
  });
  return stream;
}
```

### 麦克风 + 系统音频
- 麦克风通过 `getUserMedia({ audio: true })`
- 许多浏览器在 `MediaRecorder` 中只允许一条音轨；若需麦克风与系统音频同录，使用 `AudioContext` 混音生成单音轨再录制。

```ts
async function mixAudioTracks(displayStream: MediaStream, includeMic: boolean) {
  if (!includeMic) return displayStream;
  const mic = await navigator.mediaDevices.getUserMedia({ audio: true });

  const ctx = new AudioContext();
  const dest = ctx.createMediaStreamDestination();
  const srcs = [
    ctx.createMediaStreamSource(displayStream),
    ctx.createMediaStreamSource(mic),
  ];
  srcs.forEach(s => s.connect(dest));
  const mixed = new MediaStream([
    ...displayStream.getVideoTracks(),
    ...dest.stream.getAudioTracks(),
  ]);
  return mixed;
}
```

### MediaRecorder
- 推荐 `mimeType: 'video/webm;codecs=vp9,opus'`（不支持则回退浏览器默认）
- 片段累积后合成 Blob 并触发下载
- 使用 `timeslice` 定期刷新数据，避免内存峰值

```ts
function record(stream: MediaStream, onStop: (blob: Blob) => void) {
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
    ? 'video/webm;codecs=vp9,opus'
    : 'video/webm';

  const chunks: BlobPart[] = [];
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5_000_000 });

  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  rec.onstop = () => onStop(new Blob(chunks, { type: mime }));

  rec.start(1000); // 每 1s 刷新片段
  return rec;
}
```

### 定时自动结束
- 使用 `setTimeout` 安排停止；用户提前停止时取消
- 展示清晰的倒计时；可选使用 Wake Lock 尽量避免设备休眠

```ts
function scheduleStop(rec: MediaRecorder, ms: number, cleanup: () => void) {
  const id = window.setTimeout(() => { rec.stop(); cleanup(); }, ms);
  return () => window.clearTimeout(id);
}
```

### 下载
```ts
function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
```

---

## i18n 与基于 IP 的语言自动选择
- **默认**：英文
- **自动**：首次启动调用 GeoIP 接口获取国家/地区，映射到语言；结果缓存到 `localStorage`
- **回退**：`navigator.language`
- 用户可手动切换并持久化选择

```ts
// src/utils/geo.ts
export async function detectCountryCode(): Promise<string | null> {
  try {
    const res = await fetch('https://ipapi.co/json'); // 或自选 GeoIP 服务
    const json = await res.json();
    return json.country_code || null; // 例如 'CN'、'JP'、'KR'
  } catch { return null; }
}

// src/features/i18n/language.ts
export function countryToLang(cc?: string): 'en'|'zh'|'ja'|'ko' {
  if (!cc) return 'en';
  if (cc === 'CN' || cc === 'TW' || cc === 'HK') return 'zh';
  if (cc === 'JP') return 'ja';
  if (cc === 'KR') return 'ko';
  return 'en';
}
```

- 翻译文件位置：`public/locales/{en,zh,ja,ko}/common.json`
- 应用启动初始化 i18next；优先使用用户选择，其次使用自动检测映射

---

## 主题（明/暗）
- Tailwind 配置：`darkMode: 'class'`
- 在 `localStorage` 中持久化 `theme=light|dark`
- 在 `html` 根节点上添加/移除 `dark` 类

---

## Google AdSense 集成
- 将如下脚本添加到 `index.html` 的 `<head>`，确保所有页面加载：

```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4880646654838411" crossorigin="anonymous"></script>
```

- 注意：
  - 脚本为 async，不会阻塞录制交互。
  - 若后续为启用 ffmpeg.wasm 的 `SharedArrayBuffer`（需 COOP/COEP）设置安全头，可能与 AdSense 冲突；默认不启用转码。

---

## Tailwind 安装与配置（Vite）
```bash
npm create vite@latest screenflow -- --template react-ts
cd screenflow
npm i
npm i -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

- `tailwind.config.js`：设置 `darkMode: 'class'`
- `src/styles/index.css`：
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```
- 在 `main.tsx` 引入 `index.css`

---

## 状态管理（Zustand）
- 存储：录制状态、流引用、计时器、设置（fps、码率、麦克风/系统音频）、语言与主题
- 语言/主题持久化；录制中的临时状态仅保存在内存

---

## 隐私与安全
- 不自动开始录制，必须由用户点击触发
- 明确显示录制中的状态
- 不上传任何数据；全部本地处理并下载
- 提示系统音频与 Safari/iOS 的功能限制

---

## 部署（Vercel）
- 构建：`npm run build`（Vite 输出到 `dist/`）
- Vercel 项目 → 选择 Vite 预设
- 输出目录：`dist`
- 可为静态资源设置缓存头（可选）
- 若 GeoIP 需要密钥，将其设为环境变量，通过 `import.meta.env` 读取

---

## 可选：MP4 转码（进阶）
- 使用 `@ffmpeg/ffmpeg` 需要 `SharedArrayBuffer` → 需设置：
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Cross-Origin-Embedder-Policy: require-corp`
- 这些响应头可能导致第三方脚本（如 AdSense）不可用
- 建议：
  - 默认关闭前端转码
  - 若有需要，可在无 AdSense 的独立路由/子域上提供转码页面

---

## 最小翻译文件示例
```json
// public/locales/en/common.json
{
  "app_title": "ScreenFlow",
  "start": "Start Recording",
  "stop": "Stop",
  "pause": "Pause",
  "resume": "Resume",
  "mic": "Microphone",
  "system_audio": "System Audio",
  "duration_limit": "Duration Limit",
  "minutes": "min",
  "theme": "Theme",
  "language": "Language",
  "light": "Light",
  "dark": "Dark",
  "recording": "Recording...",
  "pick_source_hint": "Pick a tab, window, or screen in the browser prompt."
}
```
请为 `zh`、`ja`、`ko` 创建对应翻译。

---

## 验收清单
- [ ] 开始/暂停/继续/停止 稳定可用
- [ ] 定时自动停止可用且可被提前取消
- [ ] 下载的 WebM 在 Chrome/Edge/Safari 可播放（Safari 或转码）
- [ ] 系统音频在可用环境下可采集；麦克风混音可用
- [ ] i18n 选择器可用且支持 IP 自动默认 + 浏览器回退
- [ ] 主题切换可持久化
- [ ] AdSense 在所有页面加载
- [ ] 无任何上传；隐私说明清晰
- [ ] 一键部署到 Vercel

---

## 路线图
- 快捷键（聚焦时）：空格（暂停/继续）、S（停止）
- 录制体积估算与存储占用提示
- 区域裁剪与光标高亮（CSS 叠加）
- 录制后本地裁剪片头片尾
- PWA 安装与离线支持（离线录制）

---

## 建议的实现顺序
1. Tailwind + 基础布局 + 主题切换
2. i18n + 语言切换 + IP 自动检测
3. 屏幕采集 + 麦克风/系统音频开关
4. MediaRecorder + 本地下载
5. 定时自动停止 + 倒计时 UI
6. 错误处理、边界场景与交互优化
7. 在 `<head>` 集成 AdSense 并部署到 Vercel
 
 ## 作者联系方式
 - 主站：oumashu.top
 - 邮箱：wanghongxiang23@gmail.com
 - X：@Rollkey4

## 作者联系方式
- 主站：oumashu.top
- 邮箱：wanghongxiang23@gmail.com
- X：@Rollkey4


