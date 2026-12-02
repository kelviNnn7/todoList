# BluNote 问题清单与 Codex 执行交办单

> **文档用途**：汇总截至 2026-12-02 对仓库源码、测试、构建链路与历史文档全量核对后发现的全部缺陷、体验缺口、工程债务与 v1.0 规划待办，供 **Codex** 按仓库规则进行任务拆分、委派执行与独立复核。
>
> **关联基准文档**：[PRD-BluNote-2026-12-02.md](PRD-BluNote-2026-12-02.md) ｜ [BluNote-v1.0-产品需求文档.md](BluNote-v1.0-产品需求文档.md) ｜ [ui-redesign-requirements.md](ui-redesign-requirements.md) ｜ [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)

---

## 0. 给 Codex 的执行约束（必读）

1. **当前仓库状态（切勿误丢在制改动）**：
   - 当前分支为 `dev`，工作区包含 **24 个已修改文件 + 5 个新增文件**（未提交的 `v0.4.2` Paper & Glass 界面重构与收尾）。
   - 严禁执行 `git reset --hard`、`git checkout -- .` 或任何丢弃当前未提交改动的命令；请在现有工作区基础上增量修复。
2. **严格遵守 `AGENTS.md` 硬规则**：
   - **品牌中立命名**：所有代码标识符、包/crate 名、文件名、目录名、数据库名、Bundle ID（`com.todo.desktop`）、URL Scheme（`todo-widget`）和原生 Target 名严禁包含产品名；`BluNote` 仅允许出现在用户可见文案、安装包元数据、发布产物名和产品文档。
   - **YAGNI**：只实现当前已确认、在范围内、可验证的需求，禁止添加投机性抽象、多余依赖或空壳 UI 入口。
   - **协作分工**：Codex 负责分析拆解、划定修改文件范围、验收标准与独立复核；由 DSH 执行编码与补测（除非用户明确要求 Codex 自行实现）。
   - **分支与发布门禁**：仅在 `dev` 开发；未获用户明确批准，禁止合并或推送到 `main`。功能变更合并 `main` 前必须在同一变更中更新 `docs/BluNote-v1.0-产品需求文档.md`（迭代号、关联 FR、状态、更新时间、文档版本、应用版本）。
3. **建议执行顺序**：
   - 先完成 **第一部分（ISS-001 ～ ISS-006，P0 现存缺陷与基线收口）** 和 **第二部分（ISS-007 ～ ISS-009，P1 体验细节与 ICS 边界）**，将 `v0.4.2` 打磨至全门禁绿灯并干净提交到 `dev`。
   - 再与用户确认 **第四部分待拍板决策（D-01 ～ D-05）** 后，分阶段推进 **第三部分（ISS-010 ～ ISS-017，v0.5 / v0.7 / v0.9→v1.0 迭代需求）**。

---

## 1. 问题总览表

| 编号 | 阶段 | 优先级 | 类别 | 问题简述 | 核心涉及文件 | 依赖拍板 |
|---|---|---|---|---|---|---|
| **ISS-001** | Phase 0 收口 | **P0** | 高危 Bug | WidgetKit 默认 `ISO8601DateFormatter` 无法解析 JS 带毫秒时间戳（`.000Z`） | `native/TaskWidget/TaskWidget.swift` | 否 |
| **ISS-002** | Phase 0 收口 | **P0** | 口径冲突 | 日期锚点、筛选/角标、WidgetKit 三套统计口径不一致；非今日空态写死“今天” | `src/App.tsx`, `src/components/DayAnchor.tsx`, `native/TaskWidget/TaskWidget.swift` | 建议确认 D-01 |
| **ISS-003** | Phase 0 收口 | **P0** | 交互缺陷 | 快速新增点“取消”未清空内存草稿；切日期/切类型后错用旧草稿 | `src/App.tsx`, `src/components/ItemForm.tsx` | 否 |
| **ISS-004** | Phase 0 收口 | **P0** | 首帧/状态缺陷 | 冷启动 Rust 硬编码 `95` 透明度刷快照；首帧未预读手动浅/深主题导致闪跳 | `src-tauri/src/lib.rs`, `public/appearance-bootstrap.js`, `src/App.tsx` | 否 |
| **ISS-005** | Phase 0 收口 | **P0** | 安全/CI 阻断 | 前端 CI `npm audit --audit-level=moderate` 存在依赖漏洞告警（如 `picomatch`） | `package.json`, `package-lock.json` | 否 |
| **ISS-006** | Phase 0 收口 | **P0** | 工程与文档治理 | `dev` 大量未提交变更积压；主 PRD 多处仍停留在 `v0.3.10` 且 `v0.4` 规划撞号 | `docs/BluNote-v1.0-产品需求文档.md`, `README.md` | 否 |
| **ISS-007** | Phase 0/1 | **P1** | 视图边界 Bug | 展开态周时间轴静默丢失早于 08:00 或晚于 18:00 的定时会议 | `src/lib/timeline.ts`, `src/components/WeekTimeline.tsx` | 否 |
| **ISS-008** | Phase 0/1 | **P1** | 设计落差 | 缺 `⌘↩` 快捷保存、会议“在日历中查看”与设置页版本信息（与设计稿不一致） | `src/components/ItemForm.tsx`, `src/components/ItemCard.tsx`, `src/App.tsx`, `docs/ui-redesign-requirements.md` | 否 |
| **ISS-009** | Phase 1/2 | **P1** | 功能/数据风险 | ICS 导入按字符非字节限 5MB、剥离 `TZID` 时区、同 UID 静默覆盖本地编辑 | `src/lib/ics.ts`, `src/App.tsx` | 否 |
| **ISS-010** | Phase 1 (v0.5) | **P0** | v1.0 新功能 | 搜索、优先级、自定义标签与聚合视图（FR-022） | `src-tauri/src/lib.rs`, `src/lib/`, `src/components/`, `src/App.tsx` | 否 |
| **ISS-011** | Phase 1 (v0.5) | **P0** | v1.0 新功能 | 版本化完整备份、恢复（含恢复前快照）与 JSON/CSV 导出（FR-024） | `src-tauri/src/lib.rs`, `src/lib/`, `src/App.tsx` | 参考 D-05 |
| **ISS-012** | Phase 1 (v0.5) | **P1** | v1.0 新功能 | 完整设置中心（5 分区/通知状态/恢复默认）、首次引导与脱敏诊断（FR-025） | `src/App.tsx`, `src-tauri/src/lib.rs` | 参考 D-04 |
| **ISS-013** | Phase 2 (v0.7) | **P0** | 架构重构 | 合并双套通知通道并废弃 30 秒轮询，改系统级原生提醒调度与补偿（FR-010/011） | `src-tauri/src/lib.rs`, `src/lib/reminders.ts`, `src/lib/desktop.ts`, `src/App.tsx` | 否 |
| **ISS-014** | Phase 2 (v0.7) | **P0** | v1.0 新功能 | 完整重复任务与重复会议引擎及系列编辑（FR-023） | `src/types.ts`, `src/lib/calendar.ts`, `src/components/ItemForm.tsx`, `native/TaskWidget/` | 否 |
| **ISS-015** | Phase 2 (v0.7) | **P1** | v1.0 新功能 | 选中会议或日期范围导出标准 `.ics` 文件（FR-013） | `src/lib/ics.ts`, `src/App.tsx` | 否 |
| **ISS-016** | Phase 3 (v0.9) | **P0** | 数据可靠性 | 数据库版本化迁移体系与损坏自动备份留存 + 恢复引导（FR-018） | `src-tauri/src/lib.rs` | 否 |
| **ISS-017** | Phase 3 (v1.0) | **P0/P1** | 正式发布阻断 | Apple Developer ID 签名公证、架构策略、WidgetKit 与 72h 真机回归（FR-016/019） | `scripts/build-macos-dmg.sh`, `docs/RELEASE_CHECKLIST.md`, `native/` | 依赖 D-02, D-03 & 外部账号 |

---

## 2. 第一部分：P0 现存缺陷与基线收口（建议优先逐条解决）

### ISS-001：WidgetKit 日期解析不兼容 JS 毫秒级 ISO8601 时间戳（高危 Bug）

- **优先级**：P0 ｜ **关联需求**：FR-016、FR-023
- **代码证据**：
  - `native/TaskWidget/TaskWidget.swift:23-25`：
    ```swift
    var date: Date? {
        ISO8601DateFormatter().date(from: type == "meeting" ? (startAt ?? "") : (dueAt ?? ""))
    }
    ```
  - `src/components/ItemForm.tsx:154-165` 与 `src/lib/ics.ts:38` 均使用 `new Date(...).toISOString()`，产出恒定带毫秒的字符串（例如 `"2026-11-18T01:30:00.000Z"`）。
  - Apple Foundation 默认 `ISO8601DateFormatter()` 的 `formatOptions` 仅为 `.withInternetDateTime`，**不包含 `.withFractionalSeconds`**，解析带 `.000Z` 的字符串会直接返回 `nil`。
  - 另：`native/TaskWidget/TaskWidget.swift:129` 在本轮未提交改动中把 `#available(macOSApplicationExtension 14.0, *)` 改为了 `#available(macOS 14.0, *)`，需在 App Extension 编译目标下确认无告警/兼容风险。
- **问题影响**：所有单日任务和全部会议在 macOS WidgetKit 小组件中 `date` 均为 `nil`，导致小组件完全漏显单日任务与会议（仅靠字符串比对的每周任务不受影响）。
- **修改要求**：
  1. 在 `native/TaskWidget/TaskWidget.swift` 中使用复用的静态格式化器，优先按 `[.withInternetDateTime, .withFractionalSeconds]` 解析，失败时回退标准 `[.withInternetDateTime]`。
  2. 核对并确认 `#available(macOSApplicationExtension 14.0, *)` 与 `macOS 13.0` deployment target 兼容性。
- **允许修改范围**：`native/TaskWidget/TaskWidget.swift`
- **验收标准**：
  - 带 `.000Z` 毫秒与不带毫秒的 ISO8601 字符串均可准确解析为有效 `Date`。
  - Swift 语法检查通过；CI `macos-latest` 的 `xcodebuild` 编译 `TaskWidget.appex` 无错误、无新增告警。

---

### ISS-002：日期锚点、筛选/角标与 WidgetKit 统计口径不统一 + 非今日空态文案错误

- **优先级**：P0 ｜ **关联需求**：FR-009、FR-028、FR-016
- **代码证据**：
  - `src/App.tsx:841`：传给 `<DayAnchor>` 的参数为 `task={dayTasks.length}`（含已完成任务）、`meeting={itemsForDate(...).filter(meeting).length}`（含已完成、已开始会议），且 `completed` / `total` 仅算任务不算会议。
  - `src/components/DayAnchor.tsx:12`：`task || meeting || total ? ... : "今天没有安排"` —— 当用户选中**非今天**且无事项的日期时，界面仍错误显示 `"今天没有安排"`。
  - `src/App.tsx:553-557, 564`：筛选标签与 Dock 角标采用 `pendingCountForDate`（未完成待办 + **尚未开始**的未完成会议）。
  - `native/TaskWidget/TaskWidget.swift:76-80`：统计今日未完成待办 + 今日**全部**未完成会议（含已开始会议）。
  - 另：`docs/ui-redesign-requirements.md:423` 约定日期锚点统计应为“当天未完成会议 + 当天未完成待办”，与当前代码不一致。
- **问题影响**：用户在同一个日期上会看到 3 套互不相等的计数（锚点一套、筛选标签与日历角标一套、小组件一套），且查看其他无安排日期时文案误导。
- **修改要求**：
  1. 修复 `DayAnchor.tsx:12`：当 `today === false` 且无事项时显示“当天没有安排”（或“这一天没有安排”），仅 `today === true` 时显示“今天没有安排”。
  2. 按用户拍板（D-01；未另行指定时按 `ui-redesign-requirements.md:423` 口径）统一 `DayAnchor` 统计逻辑：只统计当日**未完成**待办与**未完成**会议（与 WidgetKit 一致），或在文档与无障碍标签中清晰区分“今日未完成”与“待开始会议”。明确进度环统计口径（仅任务完成率或全部事项完成率）并在 `aria-label` 如实表达。
- **允许修改范围**：`src/App.tsx`、`src/components/DayAnchor.tsx`、`src/App.test.tsx`、必要时 `native/TaskWidget/TaskWidget.swift`、`docs/ui-redesign-requirements.md`
- **验收标准**：
  - 选中今天与非今天空日期时文案准确。
  - 完成任务/会议或会议过开始时间后，日期锚点、进度环、筛选标签、日历角标、Dock 角标的行为与新测试断言 100% 一致。

---

### ISS-003：快速新增取消未清空草稿，且切换日期/类型后错误回填旧草稿

- **优先级**：P0 ｜ **关联需求**：FR-006、FR-008、FR-036
- **代码证据**：
  - `src/App.tsx:118-119, 603-611, 862-875` 与 `src/components/ItemForm.tsx:50, 90, 274`：
  - `ItemForm` 每次输入都通过 `onDraftChange` 写入 `createDraft.current`，但 `createDraft.current = undefined` 仅在保存成功回调中触发（`App.tsx:871`）。
  - 点击底部「取消」按钮或右上角「关闭」按钮仅调用 `requestClose()`，不会清空草稿。
  - 用户点击“取消”放弃录入后，切换到另一天或切换到“会议”筛选再点“新建”，弹窗仍强制恢复旧草稿（连带旧日期和旧 `type`）。
- **问题影响**：用户明确点“取消”却清不掉内容；切换日期想给明天新建事项时，静默被改回昨天的日期，极易建错日期。
- **修改要求**：
  1. 区分**明确放弃**与**误触外部暂存**：点击「取消」按钮时清空内存草稿 `createDraft.current = undefined` 并关闭；仅点击面板外部或按 `Esc` 且草稿有实质输入时保留内存草稿。
  2. 当用户手动切换了 `selectedDate` 或从不同初始类型入口打开新建时，避免把空内容或过时日期默默覆盖当前目标日期（或在恢复暂存草稿时仅恢复用户实际输入字段，或给予清晰提示/一键清空）。
- **允许修改范围**：`src/App.tsx`、`src/components/ItemForm.tsx`、`src/App.test.tsx`、`src/components/ItemForm.test.tsx`
- **验收标准**：
  - 新增测试：输入标题后点“取消”，再点“新建”时表单为空白且日期为当前选中日。
  - 新增测试：输入标题后点外部关闭，同日再次点“新建”可恢复草稿；保存成功后再次点“新建”为空白。

---

### ISS-004：冷启动 Widget 快照硬编码 95% 透明度闪刷 & 首帧主题闪烁

- **优先级**：P0 ｜ **关联需求**：FR-014、FR-016、FR-034、FR-039
- **代码证据**：
  - `src-tauri/src/lib.rs:347, 399`：应用启动 `setup` 阶段将 `WindowPreferences.widget_opacity` 硬编码为 `95`，并立即调用 `write_widget_snapshot(app.handle(), &connection, 95)` 触发 `WidgetReloader`。随后 React 挂载后 `src/App.tsx:378` 才再次调用 `invoke("set_widget_opacity", { opacity: appearanceOpacity })` 覆盖为真实设置值。
  - `public/appearance-bootstrap.js:8-20`：挂载前阻塞脚本仅同步读取并应用了 `todo.appearanceOpacity`，未读取 `todo.appearanceTheme.v1`。当用户在浅色 macOS 下手动设置深色主题（或反之）时，首帧会出现主题闪跳。
- **问题影响**：低透明度用户每次启动应用都会引起小组件无意义的 95%→目标值二次刷新；手动指定主题的用户在冷启动首帧存在可见闪白/闪黑。
- **修改要求**：
  1. 在 `public/appearance-bootstrap.js` 同步读取 `todo.appearanceTheme.v1`（逻辑与 `src/lib/appearance.ts` 的 `normalizeTheme` 保持一致），在 React 挂载前设置根元素属性（如 `document.documentElement.dataset.theme` 或供首帧 CSS 使用，保证不破坏现有 `App.opacity.test.tsx` 与 WKWebView 探针）。
  2. 避免 Rust 冷启动用硬编码 `95` 覆写已有快照中的有效透明度（例如：读取已有快照中的 `opacity` 作为启动初值，或在 `setup` 仅在快照不存在时初始化，日常由前端同步 `set_widget_opacity` 后再统一刷快照）。
- **允许修改范围**：`src-tauri/src/lib.rs`、`public/appearance-bootstrap.js`、`src/styles.css`、`src/App.tsx`、`src/App.opacity.test.tsx`
- **验收标准**：
  - Rust 单测覆盖“已有用户透明度快照时启动不被 95 覆写”。
  - 前端与 WKWebView 回归通过：手动深色/浅色 + 55%/60%/100% 冷启动首帧均无闪烁、100% 首帧背景差仍为 0。

---

### ISS-005：依赖安全审计门禁未清零（CI `frontend` 阻断）

- **优先级**：P0 ｜ **关联需求**：发布门禁（`.github/workflows/quality.yml`、`docs/RELEASE_CHECKLIST.md`）
- **代码证据**：
  - `docs/BluNote-v1.0-产品需求文档.md:114` 记录前端 CI 的 `npm audit` 因 `picomatch` 未通过；`package-lock.json` 当前锁定 `node_modules/picomatch` 为 `4.0.7`。
- **问题影响**：GitHub Actions `frontend` job 在 `npm audit --audit-level=moderate` 步骤失败，无法满足发布门禁。
- **修改要求**：
  1. 执行 `npm audit --audit-level=moderate` 与 `cargo audit --file src-tauri/Cargo.lock` 检查所有中高危告警。
  2. 以最小变更升级相关直接或传递依赖（不放宽审计级别、不删除 CI 检查步骤），重新生成干净的 lockfile。
- **允许修改范围**：`package.json`、`package-lock.json`、必要时 `src-tauri/Cargo.toml`、`src-tauri/Cargo.lock`
- **验收标准**：
  - `npm audit --audit-level=moderate` 输出 0 vulnerabilities。
  - `cargo audit --file src-tauri/Cargo.lock` 无已知安全漏洞。
  - `npm run check`、`cargo test` 全绿。

---

### ISS-006：`dev` 工作区提交收口与文档基线/版本号路线对齐

- **优先级**：P0 ｜ **关联需求**：工程约束、`AGENTS.md`、需求可追溯规则
- **代码证据**：
  - `git status` 显示 `dev` 分支有 24 个修改文件 + 5 个新增文件处于未提交状态（`v0.4.2`）。
  - `docs/BluNote-v1.0-产品需求文档.md` 中：顶部已记录 `I-046 ～ I-049`（v0.4.0～v0.4.2），但第 0.6 节、第 1 节、第 4 节、第 5 节正文仍写 `dev v0.3.10`；修订历史从 `v1.0-r21` 跳到 `v1.0-r24`（缺 r22/r23 说明）；第 5 节 Delivery Phases 把“搜索与备份”规划为 `v0.4`，已被 UI 重构占用至 `0.4.2`。
  - 仓库目前仅有 `v0.3.4`、`v0.3.6` 两个 git tag，缺少 `v0.3.8` 等关键基线锚点。
- **问题影响**：协作者查看主 PRD 会看到相互矛盾的版本号和规划阶段，增加误判与返工风险。
- **修改要求**：
  1. 待 ISS-001 ～ ISS-005（及选定的 P1 收尾项）修复并通过全部验证后，清理无关临时文件，在 `dev` 提交规范 commit。
  2. 参照 `docs/PRD-BluNote-2026-12-02.md` 同步修正 `docs/BluNote-v1.0-产品需求文档.md` 中的当前开发基线、0.6 节版本差异表、第 5 节路线版本号（调整为 `v0.5 / v0.7 / v0.9 / v1.0`），补齐本次迭代号（`I-050`）与修订记录（`v1.0-r26`），同步更新 `README.md`。
  3. **严禁未经用户批准合并或推送 `main`**；仅在用户确认后执行 `main` 合并与补打 tag。
- **允许修改范围**：`docs/BluNote-v1.0-产品需求文档.md`、`README.md`、`docs/requirements-calendar-surface.md`、`docs/ui-redesign-requirements.md`
- **验收标准**：
  - `git status` 干净，无遗漏的未跟踪源码文件。
  - `npm run verify:version` 通过；主 PRD 与 `README.md`、`package.json` 描述完全一致。

---

## 3. 第二部分：P1 体验细节与数据边界缺陷

### ISS-007：展开态周时间轴（`WeekTimeline`）静默丢弃 08:00 之前和 18:00 之后的会议

- **优先级**：P1 ｜ **关联需求**：FR-005、I-046
- **代码证据**：
  - `src/lib/timeline.ts:4-18` 硬编码 `timelineStart = 8 * 60`、`timelineEnd = 18 * 60`，对完全落在该窗口外的会议（例如 `07:00–07:30` 晨会或 `19:00–20:30` 晚间跨国会议），`start = Math.max(first, ...)` 与 `end = Math.min(last, ...)` 得到 `end <= start` 后直接被 `flatMap` 丢弃，且不进入 `allDay` 也不给出任何溢出提示。
- **问题影响**：有早间或晚间会议的用户在展开周时间轴中完全看不到这些会议，容易误以为当天没有安排。
- **修改要求**：
  - 方案二选一（优先方案 A，实现最小且不破坏固定行高）：
    - **方案 A**：在 `timelineDay` 返回 `beforeHours` / `afterHours` 溢出列表，在周时间轴顶部/底部对存在窗外会议的日期列展示紧凑的 `早间 +N` / `晚间 +N` 按钮，点击复用现有 `overflow` 弹层打开详情。
    - **方案 B**：根据本周会议起止时间动态向外扩展时间轴起止小时（默认仍滚动到当前时间或 08:00）。
- **允许修改范围**：`src/lib/timeline.ts`、`src/lib/timeline.test.ts`、`src/components/WeekTimeline.tsx`、`src/styles.css`
- **验收标准**：
  - 07:00–07:30 与 19:00–20:00 的会议在展开周时间轴中可见且可点击打开详情。
  - `src/lib/timeline.ts` 覆盖率保持 100%（满足 ≥ 90% 门禁）。

---

### ISS-008：补齐设计稿已承诺但尚未落地的交互小缺口（或清理文档承诺）

- **优先级**：P1 ｜ **关联需求**：FR-025、FR-036、`docs/ui-redesign-requirements.md` §6.9/§6.10/§6.11
- **代码证据**：
  1. `src/components/ItemForm.tsx` 未监听 `⌘↩`（`event.metaKey || event.ctrlKey` + `Enter`）快捷键提交，在多行备注 `<textarea>` 聚焦时无法用键盘直接保存（设计稿 §6.9 明确列出）。
  2. `src/components/ItemCard.tsx` 会议详情底部仅有“编辑事项”和“删除事项”，缺少设计稿 §6.10 约定的“在日历中查看”动作。
  3. `src/App.tsx:762-775` 设置面板目前只有 3 个分区（外观 / 窗口与提醒 / 数据），未展示应用版本号（如 `v0.4.2`），与 §6.11 的通用区存在差距。
- **修改要求**：
  1. 在 `ItemForm.tsx` 支持 `⌘↩` / `Ctrl+Enter` 提交表单（输入法组合态 `isComposing` 下不触发，保存中防重复提交）。
  2. 评估并在 `ItemCard.tsx` 会议详情中补齐“在日历中查看”按钮（选中该会议日期、收起详情并将焦点移至日历格），或在 `docs/ui-redesign-requirements.md` 中明确移至后续版本。
  3. 在设置页底部或通用区展示当前应用版本号（从构建常量或 `package.json` 注入，避免硬编码漂移）。
- **允许修改范围**：`src/components/ItemForm.tsx`、`src/components/ItemCard.tsx`、`src/App.tsx`、对应测试文件、`docs/ui-redesign-requirements.md`
- **验收标准**：
  - 新增单测覆盖 `⌘↩` 在备注框内提交与组合态拦截。
  - 代码行为与 `docs/ui-redesign-requirements.md` 之间不再存在无说明的落差。

---

### ISS-009：ICS 导入边界安全与冲突保护不足

- **优先级**：P1 ｜ **关联需求**：FR-012
- **代码证据**：
  - `src/lib/ics.ts:18` 使用 `content.length > 5_000_000`（字符数，不是文件字节数；含中文 UTF-8 场景与 5 MB 字节限制不一致）。
  - `src/lib/ics.ts:27` `line.slice(0, separator).split(";")[0]` 静默剥离 `;TZID=...`，把带命名时区（如 `America/New_York`）的会议错误当成本地时间解析。
  - `src/lib/ics.ts:36` 与 `src/App.tsx:669` 对相同 `UID` 的记录直接 `saveItem` 覆写，用户在本地补充过的会议备注/链接会在重新导入 `.ics` 时被静默覆盖。
  - 含 `RRULE` 的循环会议未展开且未提示用户。
- **修改要求**：
  1. 在 `App.tsx` 读取文件前先按 `file.size > 5 * 1024 * 1024` 校验真实字节数，同时保留 `parseIcs` 内保护。
  2. `parseIcs` 返回结构化解析报告：有效会议列表、跳过条数、检测到的未支持 `TZID` / `RRULE` 告警列表。
  3. 导入写入前检测与现有 `items` 的 `id`（UID）冲突；存在冲突或告警时弹出轻量确认提示，让用户选择“跳过冲突 / 覆盖已有 / 另存为新副本”，不得静默覆盖本地编辑。
- **允许修改范围**：`src/lib/ics.ts`、`src/lib/ics.test.ts`、`src/App.tsx`、`src/App.test.tsx`
- **验收标准**：
  - 超过 5 MB 字节文件被明确拒绝；带 `TZID` / `RRULE` 的测试样例产出清晰告警；同 UID 重复导入默认不静默覆盖用户修改。

---

## 4. 第三部分：v1.0 核心功能迭代待办（按阶段分期立项）

> 以下条目属于 v1.0 路线图的核心增量建设，建议按 Phase 1 → Phase 2 → Phase 3 逐期立项，每期独立走“方案评审 → DSH 实现 → Codex 复核 → 更新主 PRD → 生成验证 DMG”闭环。

### Phase 1（`v0.5`：数据组织与安全闭环）

#### ISS-010：搜索、优先级、自定义标签与聚合视图（FR-022 · P0）
- **目标**：支持事项大量积累后的秒级检索与多维整理。
- **核心范围**：
  - 数据模型新增 `priority`（`none | low | medium | high`）与 `tags: string[]`，向后兼容旧记录。
  - 在 Rust/SQLite 层建立检索索引（如 FTS5 或拆列索引），覆盖标题、备注、地点、子任务文本；支持类型、日期范围、完成状态、优先级、标签组合筛选。
  - 新增 4 类聚合视图：**今天 / 即将到来 / 已完成 / 全部**。
  - 按 `docs/ui-redesign-requirements.md` §6.16 在展开态接入搜索框、结果高亮与键盘导航（紧凑态保持克制不加搜索框）。
- **退出标准**：`10,000` 条仿真数据下搜索与组合筛选 `p95 ≤ 200 ms`，前后端测试与核心覆盖率 ≥ 90% 达标。

#### ISS-011：版本化完整备份、安全恢复与通用导出（FR-024 · P0）
- **目标**：消除纯本地存储的丢数据焦虑并支持换机迁移。
- **核心范围**：
  - 导出带 `schemaVersion`、导出时间、条数与 SHA-256 校验和的完整备份文件。
  - 恢复前展示备份摘要与影响范围，执行恢复前**自动在应用数据目录生成“恢复前快照”**支持回滚；对损坏、伪造或高于当前支持的未来版本文件安全拒绝并给出明确原因。
  - 支持 JSON 与 CSV 通用导出；导入合并支持“跳过 / 合并 / 复制”冲突策略。
- **退出标准**：固定数据集 + 损坏文件/未来版本/中断故障注入测试 100% 通过，零数据丢失。

#### ISS-012：完整设置中心、首次引导与脱敏诊断（FR-025 · P1）
- **目标**：完善新用户引导、自助排障与设置归类。
- **核心范围**：
  - 设置页补齐 5 分区（外观 / 窗口 / 提醒 / 数据 / 通用），增加系统通知权限状态检测与被拒时的“打开系统设置”按钮、版本与关于信息、“恢复默认窗口位置与外观（不删业务数据）”。
  - 首次启动轻量引导（新建、视图切换、拖动/锁定、通知授权，支持一键跳过且仅展示一次）。
  - 用户主动触发的**脱敏诊断包导出**（系统版本、应用版本、DB schema 版本、条目计数、窗口/权限状态；**严禁包含任何任务标题、备注、地点、链接或用户路径**）。

---

### Phase 2（`v0.7`：可靠提醒与完整计划引擎）

#### ISS-013：统一操作系统级提醒调度与休眠补偿（FR-010, FR-011 · P0）
- **现状痛点**：当前任务通知走 Rust `notify-rust`（`src-tauri/src/lib.rs:234`），会议通知走 JS `@tauri-apps/plugin-notification`（`src/lib/desktop.ts:28`），两者均靠前端 `App.tsx:508` 每 30 秒轮询；退出应用或系统休眠必然漏报，且 `notify-rust` 按钮动作在 macOS 真机未签收。
- **核心范围**：
  - 废弃前端 30 秒轮询与双通道，在 Rust / macOS 原生层统一接入系统级通知调度（如 `UNUserNotificationCenter`），并建立持久化的 `reminder_jobs` 调度与幂等去重表。
  - 事项编辑、完成、删除、稍后提醒或 ICS 更新时原子同步取消旧调度并重建新调度。
  - 电脑休眠唤醒、时区/夏令时变更或重新启动后，60 秒内自动补偿错过提醒且不重复弹窗。
  - 保留“30 分钟 / 1 小时 / 明天 9:00 / 自定义”稍后提醒与每日 3 次上限。
- **退出标准**：覆盖重启、休眠唤醒、时区/DST 切换、并发去重场景，常驻触达率 ≥ 99%。

#### ISS-014：完整重复任务与重复会议引擎（FR-023 · P0）
- **目标**：在现有“每周多选星期任务”基础上补齐完整周期计划能力。
- **核心范围**：
  - 支持每日、工作日、每周多选、每月（月末顺延当月最后有效日）、自定义间隔，以及按结束日期或次数终止。
  - 支持会议重复与重复任务提醒；明确采用本地墙上时间语义，跨夏令时保持用户选定时刻。
  - 支持“仅本次 / 本次及以后 / 整个系列”的编辑与删除（`recurrenceRule`、`seriesId`、`exceptionType`）。
  - 同步更新 `native/TaskWidget/TaskWidget.swift` 的例次投影逻辑，保持主应用与小组件完全一致。

#### ISS-015：ICS 导出（FR-013 · P1）
- **目标**：支持将选中会议或指定日期范围内的会议导出为标准 RFC 5545 `.ics` 文件（含标准转义、时区/UTC 规范、UID 稳定生成），与外部日历工具无损交换。

---

### Phase 3（`v0.9 RC → v1.0`：可靠性与正式分发闭环）

#### ISS-016：版本化数据库迁移框架与损坏自救（FR-018 · P0）
- **核心范围**：
  - 建立顺序化、事务化的 `schemaVersion` 迁移器（支持从 v1/v2 平滑升至 v1.0 schema），迁移前自动保留备份副本，失败时原子回滚。
  - 启动检测 `todo.db` 完整性（如 `PRAGMA quick_check`）；一旦损坏，**禁止覆盖为空库**，将原文件重命名保留（如 `todo.db.corrupt-<timestamp>`），并在 UI 引导用户从备份文件恢复。

#### ISS-017：macOS 正式签名公证、WidgetKit 闭环与 72h 长稳发布（FR-016, FR-019 · P0/P1）
- **外部前置阻塞（非代码缺陷）**：需账号持有人提供 Apple Developer Program、Developer ID Application 证书、注册 `group.com.todo.desktop` App Group、同 Team 签名配置及 `notarytool` 钥匙串凭据（详见 [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)）。
- **工程与验收任务**：
  - 升级 `scripts/build-macos-dmg.sh` 支持正式 Developer ID 由内到外签名（`TaskWidget.appex` → `WidgetReloader` → `BluNote.app` → `.dmg`）、公证提交与 `stapler` 装订校验。
  - 按 D-02 落地 `arm64` / `x64` / Universal 2 打包与架构标注策略。
  - 在 macOS 13/14/15 真机跑完：全新安装、覆盖升级、卸载重装数据保留、多屏热插拔、系统“降低透明度”开关、VoiceOver 全键盘导航、WidgetKit 添加与刷新、72 小时长稳（0 个 P0/P1）。

---

## 5. 第四部分：待用户拍板的 5 项决策

请 Codex 在涉及以下需求设计前先向用户确认；若用户未另行调整，可按括号内默认方案推进设计评审：

| 编号 | 决策主题 | 选项与影响 | 关联问题 |
|---|---|---|---|
| **D-01** | 日期锚点与 WidgetKit 统计口径 | A. 统一为“未完成待办 + 未完成会议”（与 `ui-redesign-requirements.md:423` 一致）；B. 全部对齐日历角标“未完成待办 + 未开始未完成会议”；C. 锚点显示当日总览、筛选显示待处理（需文案明确区分）。（默认建议：**A**） | ISS-002 |
| **D-02** | macOS v1.0 芯片架构策略 | A. 仅发 Apple Silicon（`arm64`）；B. 发布 Universal 2 通用 DMG；C. 分别发布 `arm64` 与 `x64` 两个 DMG。 | ISS-017 |
| **D-03** | WidgetKit 在 v1.0 中的发布地位 | A. 作为 v1.0 强制门禁，随正式签名同步交付；B. 若正式签名延期，先作为可选能力独立发布主应用。 | ISS-017 |
| **D-04** | 窗口“始终置顶”开关 | 当前仅有“普通窗口”与“桌面底层小组件”，是否按 `US-20` 在设置中新增“始终置顶（Always on Top）”？ | ISS-012 |
| **D-05** | 本机自动滚动备份策略 | 除手动导出/恢复外，是否默认开启“按日/按周自动滚动保留最近 N 份本地备份”？若开启，默认保留份数与存储路径如何设定？ | ISS-011 |

---

## 6. 第五部分：Codex 独立复核验证命令清单

每完成一轮修复或阶段迭代，须按仓库要求独立复核以下全部命令并记录真实结果（不省略失败项、不放宽阈值）：

```bash
# 1. 前端完整质量门禁（ESLint 0 warning + Vitest + src/lib >= 90% 覆盖率 + 生产构建）
npm run check

# 2. 版本一致性校验（package.json / src-tauri/tauri.conf.json / src-tauri/Cargo.toml）
npm run verify:version

# 3. 前后端依赖安全审计
npm audit --audit-level=moderate
cargo audit --file src-tauri/Cargo.lock

# 4. Rust 格式、静态检查与单测
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml

# 5. macOS 真实 WKWebView 透明度与光束回归
npm run test:webkit

# 6. 品牌中立命名扫描（确认 src/ 与 src-tauri/src/ 与 native/ 业务标识符无产品名泄漏）
rg -i "blunote" src src-tauri/src native

# 7. macOS 安装包构建（完整 Xcode 环境含 WidgetKit；仅 CLT 环境则先验证主应用）
bash scripts/build-macos-dmg.sh
```
