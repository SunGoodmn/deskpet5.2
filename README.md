# DeskPet 5.2（四季版）

![DeskPet 5.2 Banner](assets/images/banner.jpg)

一个基于 Electron 的桌面宠物小世界，包含 **「七月流火」**（乌鸦、蜗牛、蜜蜂、青蛙、菜地与春夏秋冬四季生态）和 **「茶壶蜗牛」** 两种模式，支持多屏显示、托盘控制面板与自动存档恢复。

## 下载使用（GitHub Releases）

普通用户无需安装 Node.js 或 Python，直接前往 [Releases 页面](https://github.com/SunGoodmn/deskpet5.2/releases/latest) 下载对应系统的成品压缩包，解压即可运行：

| 平台 | 架构 | 正式安装包（推荐） | 绿色免安装包 |
| :--- | :--- | :--- | :--- |
| **macOS** | Apple Silicon (`arm64`) | `DeskPet5-<version>-mac-arm64.dmg` | `DeskPet5-<version>-mac-arm64.zip` |
| **Windows** | `x64` | `DeskPet5-Setup-<version>-win-x64.exe` | `DeskPet5-<version>-win-x64.zip` |
| **Linux** | `x64` | `DeskPet5-<version>-linux-x64.AppImage` | `DeskPet5-<version>-linux-x64.zip` |

> - 每次发布均附带 `SHA256SUMS.txt` 可用于校验文件完整性。
> - macOS 默认使用 ad-hoc 签名；首次打开如遇系统安全提示，可在终端执行：
>   ```bash
>   xattr -dr com.apple.quarantine /Applications/DeskPet5.app
>   ```

## 快速开始（从源码运行与构建）

### 环境要求

- Node.js >= 20
- Python >= 3.10

### 1. 安装运行与打包工具

```bash
npm run setup:tools
```

如需运行 Playwright 浏览器自动化测试，可执行：

```bash
python3 scripts/setup.py --tools
```

### 2. 构建应用

```bash
npm run build
# 或在 macOS / Linux 下：
./scripts/build.sh
```

构建脚本会从 `src/` 干净生成 `app/`，并自动对生成的全部 JS 文件执行 `node --check` 语法校验。

### 3. 本地启动

```bash
npm start
```

### 4. 运行测试

```bash
# 快速 Node 单元测试（零外部依赖）
npm run test:unit

# 快速 CI 冒烟测试（校验 world-sim / world-view / panel 与四季存档容错）
python3 tests/ci/smoke_ci.py

# 季节时钟与存档容错测试
python3 tests/ci/season.py
```

### 5. 本地打包（electron-builder）

```bash
npm run pack:mac    # 生成 out/DeskPet5-<version>-mac-arm64.{dmg,zip}
npm run pack:win    # 生成 out/DeskPet5-Setup-<version>-win-x64.exe 与 .zip
npm run pack:linux  # 生成 out/DeskPet5-<version>-linux-x64.{AppImage,zip}
npm run pack:all    # 打包全部三平台
```

## 目录结构

```text
.
├── .github/workflows/  # CI 质量门限与三平台自动 Release（ci.yml / release.yml）
├── assets/             # 静态资源
│   ├── icons/          # 应用图标（icon.icns / icon.ico）
│   ├── images/         # 宣传图（banner.jpg）
│   └── macos/          # macOS Info.extra.xml
├── docs/               # 规则说明、交接文档与开发记录
├── legacy/             # 历史版本与早期定稿预览归档（old/、previews/）
├── scripts/            # 跨平台构建、启动、打包与环境脚本
├── src/                # 核心源码（按层与职责拆分，构建后输出到 /app）
│   ├── main/           # Electron 主进程（生命周期、配置、窗口、菜单、IPC 路由、更新检查）
│   ├── panel/          # 控制面板前端（图标、概率表、分布编辑器、页面、路由）
│   ├── world/          # 世界模拟与渲染核心入口及 manifest.json
│   ├── snail/          # 茶壶蜗牛前端页面与交互脚本
│   ├── shared/         # 主进程与渲染层共享模块及静态资源
│   ├── parts/          # 按领域分类的生态零件（creatures / field / weather / winter / made / generators）
│   └── package.json    # 应用元信息与版本号
├── tests/              # 分层测试：ci/（门限）、unit/（单测）、soak/（压测）、manual/（手工）
├── third_party/        # 第三方参考与开源许可（powder-snow MIT）
├── tool/               # Electron 与打包工具依赖锁文件
├── AGENTS.md           # 面向人类与 AI Agent 的协作与架构指南
├── CLAUDE.md           # Claude Code 项目上下文说明
├── package.json        # 统一任务入口脚本
└── README.md
```

> 说明：根目录下的 `/app/` 与 `/out/` 为构建与打包产物，已在 `.gitignore` 中忽略，统一通过 `npm run build` 生成。

## CI/CD 与三平台自动发布

- **CI 门限（`.github/workflows/ci.yml`）**：每次 Push / PR 到 `main` 时自动触发：
  1. 在 Linux 与 Windows 上校验版本号一致、从 `src/` 干净构建 `app/`，运行 `npm run test:unit` 单元测试，并检查全部 JS 与 Python 语法。
  2. 在无头 Chromium 中运行 `tests/ci/smoke_ci.py`（涵盖模拟层、渲染层与控制面板）和 `tests/ci/season.py`。
- **三平台自动 Release（`.github/workflows/release.yml`）**：推送形如 `v5.2.0` 的 Git Tag 时自动触发：
  1. 校验 Tag 版本号与 `package.json` / `src/package.json` 一致，并通过冒烟测试门限。
  2. 在 `macos-latest`（arm64）、`windows-latest`（x64）、`ubuntu-latest`（x64）上并行打包，生成对应 `.zip` 与 `SHA256SUMS.txt`。
  3. 自动创建 GitHub Release 并上传成品压缩包（普通用户直接下载解压运行，无需本地安装 Node/Python）。

发布新版本示例：

```bash
# 1. 同步更新 package.json 与 src/package.json 的 version（例如 5.2.1）
# 2. 提交并推送 tag
git tag v5.2.1
git push origin v5.2.1
```

## 开源致谢

- 积雪物理模拟借鉴了 `powder-snow`（MIT License，详见 [third_party/snowcore/LICENSE](third_party/snowcore/LICENSE)）。
