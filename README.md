# BluNote

BluNote 是一款面向 macOS 的轻量桌面待办挂件，用紧凑的日历、任务和会议视图帮助用户管理当天安排。应用采用 Tauri 2、React 19 与本地 SQLite，数据与设置默认只保存在本机。

当前版本：`main` 为 `0.3.8`，`dev` 开发基线为 `0.4.2`（I-050）。

## 支持平台

| 平台 | 最低要求 | 当前构建说明 |
|---|---|---|
| macOS | macOS 13 | 本地 DMG 按构建机器架构生成；`main` 稳定包为 Apple Silicon `arm64` 0.3.8，`dev` 开发基线为 0.4.2 |

面向外部用户正式分发前，macOS 安装包需要 Developer ID 签名与 Apple 公证。Intel 与 Apple Silicon 通用的安装包还需要额外构建 Universal 2 产物。

## 已实现功能

### 任务与会议

- 新建、继续编辑、完成和删除工作任务或部门会议。
- 快速新增浮层锚定顶栏钴蓝按钮，默认当前选中日、标题立即聚焦，只填标题即可保存；备注、重复、提醒和子任务在“更多设置”中按需展开。⌘↩ / Ctrl+Enter 保存，取消清空；Esc 或点击外部暂存有输入的草稿，可从同日期和初始类型入口恢复。
- 新增任务时可选择单日，或从指定日期起按每周一个或多个星期重复；每次出现可独立完成。
- 任务支持一层子任务、独立计划时间和完成进度汇总。
- 完成事项原位保留并显示“已完成”；成功提示不抢焦点，可键盘触达撤销，并恢复因完成而自动勾选的子任务。
- 任务支持指定时间提醒，以及 30 分钟、1 小时、次日 9:00 和自定义稍后提醒。
- 每个任务每天最多稍后提醒 3 次，避免无限重复通知。
- 会议支持开始/结束时间、地点、HTTP/HTTPS 会议链接，以及提前 5、15、30 或 60 分钟提醒。
- 编辑原有事项时保留记录 ID、创建时间、子任务进度和未变化的提醒状态，不会重复创建记录。
- 支持导入最大 5 MiB 的 ICS 日历文件，内容在本机解析。遇到同 UID 先确认，可跳过、覆盖或另存副本；命名时区会议跳过，重复规则仅导入首场并提示。

### 日历与布局

- 周视图固定以周一为第一天、周日为最后一天；周视图使用数字角标，月视图使用蓝/琥珀圆点。
- 月视图补齐完整自然周；日期角标统计当天未完成待办和未完成会议，会议开始后仍计入。过去日期存在未完成待办时使用琥珀色，并在可访问名称中同时说明“有逾期事项”。
- 日期锚点、筛选、日历、Dock 和 WidgetKit 采用同一未完成统计口径。进度环展示当天任务完成率。
- 启动、跨日或重新回到前台时自动定位当天；切换周/月视图保留当前选中日期并定位对应周期；切换紧凑/展开窗口保留选中日期、筛选、翻页位置和已展开事项，日历视图按布局在本次会话内分别记忆。
- 冷启动不读取旧月偏好，紧凑与展开首次进入都默认周视图；同一会话内周/月可手动切换，来回切换布局不会互相覆盖。
- 收起状态为 `360 × 620` 紧凑挂件，展开状态为 `900 × 640` 双栏窗口；最小支持 `340 × 520`。
- 紧凑态顺序为顶栏、日历、日期标题与分类、可滚动清单；展开后待办与日历左右排列，各占可用画幅的 50%，并按“全天”和“有时间”分组。展开周时间轴提供窗外会议的早间和晚间入口，会议详情可返回对应日历格。
- 待办列表可独立上下滚动，并支持键盘聚焦；四档字体与长中英文项目在最小窗口下不裁切、不横向溢出。
- 日期格 Tab 只保留一个入口，左右按日、上下按周移动焦点，在周/月边界继续浏览；Enter 或空格才选中日期。今天使用下划线、选中使用钴蓝底、键盘焦点使用独立外环；鼠标指针进入日期格当帧即出现静态描边，随后走 900 ms 单圈蓝青边缘轨迹并停在静态淡描边；描边用单一 SVG 节点直接移动，快速扫格不重渲染整个应用、不残留/重复，移出/滚动/切视图/失焦/拖动清理，键盘焦点与触摸不启动光束。
- 周/月只保留本次会话的按布局记忆，不写入旧偏好；设置和新建浮层互斥，点击设置外部自动收起。
- 透明无边框窗口关闭 macOS 原生矩形阴影并显式使用透明窗口背景；`html`、`body`、`#root` 与外壳圆角外区域保持透明，紧凑/展开、55%/100%、失焦/重获焦点都不会出现圆角外的细黑直角边线。

### 桌面窗口

- 无边框透明窗口，支持浅色、深色和跟随系统，手动主题在首帧前恢复。设置底部显示当前应用版本。
- 采用 V2 组合界面：浅色近 `#F7F8FA` 外壳与钴蓝 `#2448BE` 强调；深色使用 `#171D29` / `#222B3A` 与亮蓝强调，支持高对比度、减少动态和降低透明度回退。顶栏、日历、清单、空态、设置和浮层共用同一外壳材质 alpha，以描边、留白和低 alpha 状态色分隔。
- 鼠标按压主要操作缩放至 97% 并在 120 ms 内恢复；快速新增浮层以 180 ms 进入、120 ms 退出并自锚点缩放淡入，键盘与减少动态模式立即完成，不引入动画依赖。
- 设置使用四档滑杆调节字体，当前标准字号为第 1 档，后续三档逐级放大；界面不额外显示档位百分比提示，点击设置栏外部时自动收起。
- 支持拖动窗口、八方向边缘拉伸、位置锁定与 8 px 屏幕边缘吸附。
- 窗口始终限制在当前显示器的可视工作区内。
- 冷启动固定使用正常紧凑尺寸，仅恢复上次窗口位置，避免 Retina 物理像素导致的缩放异常。
- 支持 55%–100% 外观透明度调节，5% 步进并在 React 挂载前读取。所有可见材质共用一次 alpha 合成，避免外壳与面板重复叠加；100% 使用确定性实色，55/60/75/95 按档透底；系统“降低透明度”时强制不透但保留滑杆值。浮层打开时仅遮蔽重叠正文，不改变布局、滚动或焦点。
- 支持普通窗口与桌面小组件模式切换。
- 支持关闭后托盘驻留、单实例运行和开机自启。

### macOS 原生小组件

- 提供 WidgetKit 小、中尺寸小组件工程。
- 显示今日未完成任务与会议，启动时保留已有快照的有效透明度。
- 通过 App Group 本地快照共享数据，点击可返回主应用。
- 完整构建需要 Xcode、XcodeGen、有效的 App Group 与一致的 Apple Team 签名。

## 技术架构

| 层级 | 技术 | 主要职责 |
|---|---|---|
| UI | React 19、TypeScript、CSS、Lucide | 日历、任务卡片、编辑表单与响应式布局 |
| 桌面运行时 | Tauri 2 | 窗口、托盘、单实例、通知、自启和安装包 |
| 本地服务 | Rust | SQLite 访问、系统通知桥接、窗口边界与 Widget 快照 |
| 数据库 | SQLite（rusqlite bundled） | 本机事项、提醒状态和数据库迁移 |
| macOS 小组件 | SwiftUI、WidgetKit | 原生桌面小组件与主应用深链 |
| 测试 | Vitest、Testing Library、Rust tests | 业务逻辑、组件交互、窗口状态和数据库迁移 |

## 项目结构

```text
todoList/
├── src/                    # React 前端
│   ├── components/         # 事项卡片与新增/编辑表单
│   ├── lib/                # 日历、ICS、提醒、存储和校验逻辑
│   └── assets/             # 应用内图标
├── src-tauri/              # Tauri/Rust 桌面端
│   ├── capabilities/       # 最小权限配置
│   ├── icons/              # macOS 打包图标
│   └── src/                # SQLite、窗口、通知和托盘实现
├── native/                 # macOS WidgetKit 与刷新桥接程序
├── scripts/                # macOS DMG 构建脚本
├── docs/                   # 功能文档、需求文档与发布检查
└── .github/workflows/      # 质量检查和 macOS 构建
```

## 本地开发

### 环境要求

- Node.js `22.13+` 或 `24+`（推荐 22 LTS）
- npm
- Rust stable
- 对应平台的 [Tauri 2 系统依赖](https://v2.tauri.app/start/prerequisites/)
- 构建完整 macOS WidgetKit 版本时需要完整 Xcode 与 XcodeGen

### 安装与运行

```bash
npm ci
npm run tauri dev
```

只调试浏览器界面时可以运行：

```bash
npm run dev
```

## 质量检查

提交代码前执行：

```bash
npm run check
npm run verify:version
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
cargo audit --file src-tauri/Cargo.lock
```

`npm run check` 会依次执行 ESLint、带覆盖率的 Vitest 和生产构建。覆盖率门禁固定为 `src/lib/**/*.ts` 核心逻辑 statements 与 lines 均不低于 90%；覆盖范围包含全部核心模块，不使用 ignore 或排除低覆盖文件。当前全项目覆盖率不作为 90% 门禁，实际数值以 `coverage/coverage-summary.json` 为准。

`npm run verify:version` 校验 `package.json`、`src-tauri/tauri.conf.json` 与 `src-tauri/Cargo.toml` 的版本完整性，主版本不一致或完整版本漂移都会直接失败。提交前还应运行 `npm audit --audit-level=moderate` 与 `cargo audit --file src-tauri/Cargo.lock`（首次使用需 `cargo install cargo-audit --locked`）；GitHub Actions 会运行依赖审计、覆盖率门禁、WKWebView 透明度像素回归并构建 macOS 安装包。

`npm run test:webkit` 在真实 macOS WKWebView 中使用独立非持久化数据，在纯黑/纯白背景下比较材质。60% 档外壳通道差约 102/255，紧凑和展开的清单、日历平坦面均约 80/255；100% 档均为 0。测试覆盖首次绘制、失焦/聚焦、拖动和日历光束，不代表已在不同版本的 macOS 真机验证。Paper & Glass 的本地截图与 WKWebView 证据位于 `output/ui-paper-glass/`。

常用命令：

| 命令 | 用途 |
|---|---|
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run test` | 执行前端测试 |
| `npm run test:coverage` | 生成核心逻辑覆盖率报告并执行 90% 阈值 |
| `npm run test:webkit` | 运行 WKWebView 透明度像素回归（仅 macOS） |
| `npm run verify:version` | 校验 package/Tauri/Cargo 版本一致性 |
| `npm run lint` | 执行 ESLint |
| `npm run build` | 执行 TypeScript 与 Vite 生产构建 |
| `npm run check` | 执行前端完整质量检查 |
| `npm run tauri dev` | 启动桌面应用开发模式 |
| `npm run tauri build` | 构建当前平台安装包 |

## 安装包构建

### 标准 Tauri 构建

```bash
npm ci
npm run check
npm run tauri build
```

默认产物位于 `src-tauri/target/release/bundle/dmg/`。

### 包含 WidgetKit 的 macOS DMG

```bash
bash scripts/build-macos-dmg.sh
```

该脚本会构建主应用、WidgetKit 扩展和刷新桥接程序，将扩展嵌入应用后进行签名与 DMG 封装。版本以 `package.json` 为唯一来源：脚本先调用 `verify-app-version` 校验 Tauri/Cargo 版本，再把 `MARKETING_VERSION` 与 `CURRENT_PROJECT_VERSION` 注入 `xcodebuild`，避免 Widget 的 `Info.plist` 写死旧版本。构建完成后会校验主应用与 `TaskWidget.appex` 的 `CFBundleShortVersionString`、`CFBundleVersion` 均与 `package.json` 一致，并在 DMG 挂载后再次校验同一组版本。

macOS CI 会为每个提交构建包含 WidgetKit 的完整 DMG，产物名称为 `macos-dmg-<git-sha>`。未配置 Developer ID 时生成的本地签名安装包只适合开发验收，不能替代正式签名和 Apple 公证。

## 数据与隐私

- 无账号、云同步或内置遥测。
- 事项保存在系统应用数据目录的 `todo.db`。
- 数据库使用参数绑定，事项 JSON 长度限制为 65,535 字节。
- ICS 文件只在本机解析，不上传文件内容。
- 会议链接只接受 HTTP/HTTPS 协议。
- Content Security Policy 禁止加载任意远程脚本。
- WidgetKit 只通过 `group.com.todo.desktop` App Group 读取本地快照。

卸载应用前如需保留数据，请先备份系统应用数据目录中的 `todo.db`。

## 代码命名规范

- 源码标识符、包名、文件名、目录名、数据库名和系统协议名必须按职责命名，不得包含具体 App 或产品品牌名称。
- 产品名称只允许出现在用户可见文案、安装包展示信息和产品文档中。
- 兼容历史版本所需的旧值必须封装在独立迁移逻辑中，不得扩散到业务代码。
- 新增模块优先采用 `task`、`calendar`、`widget`、`storage` 等领域或职责词汇。

## 分支约定

- `main`：已评审、已测试的稳定代码。
- `dev`：后续功能开发分支。
- 新需求先在 `dev` 完成开发和验证，获得批准后再合并至 `main`。

## 当前限制

- 当前不支持账号体系或跨设备同步。
- 当前不支持 Apple EventKit、Microsoft Outlook 账户直连，仅支持 ICS 文件导入。
- macOS WidgetKit 需要完整 Xcode、App Group 和正式 Apple Team 签名。
- 仅安装 Xcode Command Line Tools 时，`npm run tauri build` 只能生成主应用 DMG；包含 WidgetKit 扩展的 DMG 必须使用完整 Xcode。本轮 0.4.2 工作区按要求不生成 DMG；完整 WidgetKit 包由后续独立核验或同 SHA 的 macOS CI 构建。
- 正式公开分发仍需完成 macOS Developer ID 签名与 Apple 公证；当前开发机未发现有效 codesigning identity，这是外部发布阻塞，不是代码缺陷。
- 当前本地 macOS 安装包为 Apple Silicon `arm64`，Intel Mac 需要单独的 x86_64 或 Universal 2 构建；CI 产物架构以构建 runner 为准并在文件名中标注。

## 相关文档

- [BluNote v0.2.2 历史功能说明书](docs/BluNote-v0.2.2-功能说明书.md)
- [BluNote v1.0 产品需求文档](docs/BluNote-v1.0-产品需求文档.md)
- [上线前检查清单](docs/RELEASE_CHECKLIST.md)

## 许可证

本项目使用 [MIT License](LICENSE)。
