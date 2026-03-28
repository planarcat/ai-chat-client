# AI Chat Client

Electron + Vue 3 + Vite + TypeScript 桌面聊天客户端：单会话、纯文本、**进程内 Mock 流式**（无真实模型与后端）。

## 环境

- **Node.js**：建议使用当前 Electron + Vite 文档推荐的较新稳定主版本
- **pnpm**：唯一包管理器（见 `pnpm-lock.yaml`）

## 常用命令

```bash
pnpm install
pnpm dev
pnpm build
pnpm pack
```

`package.json` 中的脚本通过 `node ./node_modules/electron-vite/...` 与 `node ./node_modules/electron-builder/cli.js` 调用 CLI，避免个别环境下找不到 `node_modules/.bin` 下的命令。

- **`pnpm dev`**：开发调试（含热更新）
- **`pnpm build`**：仅构建到 `out/`
- **`pnpm pack`**：构建并调用 electron-builder 产出安装包/解压目录（Windows / macOS 需在对应系统上执行；无代码签名）

## Mock 与 .env

复制 `.env.example` 为 `.env` 后可调整。在消息中输入 **「触发错误」** 可演示错误条提示；**「中止生成」** 可在流式输出中途打断。

## 安全

主进程：`contextIsolation: true`，`nodeIntegration: false`；preload 仅窄暴露占位 API。

## 故障排查

### `Error: Electron uninstall`（启动 `pnpm dev` 时）

表示 **Electron 可执行文件未下载完成**：`node_modules/electron` 下没有由官方 `install.js` 生成的 `path.txt`。常见原因：

- 曾使用 **`pnpm install --ignore-scripts`**（跳过了 `electron` 的 `postinstall`）；
- 安装时网络中断，或访问 GitHub 发布资源较慢/失败。

**处理：**

1. 在项目根目录执行（必要时多试几次或换网络）：

   ```bash
   pnpm run electron:install
   ```

   或直接重新安装并允许生命周期脚本：

   ```bash
   pnpm install
   ```

2. 若下载极慢，可临时使用镜像（PowerShell 示例）：

   ```powershell
   $env:ELECTRON_MIRROR="https://npmmirror.com/mirrors/electron/"
   pnpm run electron:install
   ```

完成后应出现 `node_modules/electron/path.txt`，再执行 `pnpm dev`。
