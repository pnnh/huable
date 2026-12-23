# Feature Specification: 数据库工具目录

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-23

**Status**: Draft

**Input**: 公开 `/[lang]/tools` 改为从 tools 表读取；新增仅 admin 可访问的 `/console/tools` 做增删改查；表只保留 ID、标题、介绍、URL；移除 tags 及其它信息；移除 `/[lang]/tools/[toolId]` 详情页。

## Clarifications

### Session 2026-12-23

- Q: 标题/介绍是否分中英文？ → A: 单语文案，中英页面显示同一套标题和介绍。
- Q: 现有 6 个写死工具？ → A: 不导入，表从空开始，由管理员重新录入。
- Q: 去掉详情页后如何打开工具？ → A: 仅「开始使用」按钮打开 URL；卡片本身不跳转。
- Q: ID 如何产生？ → A: 系统自动生成，管理员不填写。
- Q: URL 允许哪些值？ → A: 仅允许 http/https 绝对地址。
- Q: 控制台界面？ → A: 列表页 + 新建页与编辑页。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 浏览公开工具列表 (Priority: P1)

访客打开 `/[lang]/tools`，看到 tools 表中的全部工具。每张卡片显示标题和介绍，以及「开始使用」。点击「开始使用」在新标签打开该工具的 URL。卡片其它区域不再进入详情页。切换 en/zh 时标题和介绍保持同一套文案。表为空时显示空状态。

**Why this priority**: 公开工具入口必须先能从数据库读出并展示。

**Independent Test**: 向表中写入一条工具后打开 `/zh/tools` 与 `/en/tools`，两边看到相同标题和介绍；点击「开始使用」打开其 URL；访问 `/zh/tools/basex` 得到 404。

**Acceptance Scenarios**:

1. **Given** tools 表中有工具，**When** 访客打开 `/[lang]/tools`，**Then** 列出全部工具的标题和介绍，不显示 logo、tags、功能列表或详情正文。
2. **Given** 某工具有合法 URL，**When** 访客点击「开始使用」，**Then** 在新标签打开该 URL。
3. **Given** 访客在工具卡片上点击标题或介绍，**When** 未点「开始使用」，**Then** 不进入 `/[lang]/tools/[toolId]`。
4. **Given** tools 表为空，**When** 访客打开列表，**Then** 看到空状态，而不是旧的写死工具。
5. **Given** 访客切换语言，**When** 再次查看列表，**Then** 同一工具的标题和介绍不变。
6. **Given** 旧详情地址 `/[lang]/tools/[toolId]`，**When** 访客访问，**Then** 返回 404。

---

### User Story 2 - 管理员维护工具 (Priority: P1)

`sysrole=admin` 的用户从控制台进入 `/console/tools`，查看全部工具，并可新建、编辑、删除。非管理员不能进入该页或对应写接口。新建时系统生成 ID。标题、介绍、URL 均必填；URL 必须是 http 或 https 绝对地址。

**Why this priority**: 列表数据只能由管理员维护，否则公开页无内容可展示。

**Independent Test**: 以管理员登录后创建一条工具，公开列表立即可见；再编辑标题后公开列表更新；删除后公开列表不再出现。普通用户打开 `/console/tools` 被送回 `/console`。

**Acceptance Scenarios**:

1. **Given** 当前用户是 admin，**When** 打开控制台首页，**Then** 看到进入工具管理的入口，并可打开 `/console/tools`。
2. **Given** admin 在 `/console/tools/new` 填写合法标题、介绍和 URL 并保存，**When** 返回列表，**Then** 新工具出现，且带有系统生成的 ID。
3. **Given** admin 打开某工具编辑页并修改标题、介绍或 URL 后保存，**When** 再看公开列表，**Then** 显示更新后的内容。
4. **Given** admin 确认删除某工具，**When** 删除完成，**Then** 控制台列表和公开列表都不再出现该工具。
5. **Given** 标题、介绍或 URL 为空，或 URL 不是 http/https 绝对地址，**When** 保存，**Then** 不写入数据，并提示错误。
6. **Given** 当前用户不是 admin，**When** 访问 `/console/tools`、新建页或编辑页，**Then** 被重定向到 `/console`。
7. **Given** 当前用户不是 admin，**When** 调用工具写接口，**Then** 请求被拒绝，数据不变。

---

### User Story 3 - 只读查看单条工具 (Priority: P2)

管理员在列表中能看到每条工具的 ID、标题、介绍和 URL，并可进入编辑页核对当前值。编辑页只展示这四个字段，不再出现 logo、tags 或其它旧字段。

**Why this priority**: 增删改之前需要能查到现有记录。

**Independent Test**: 创建一条工具后，在列表和编辑页都能看到其 ID、标题、介绍、URL。

**Acceptance Scenarios**:

1. **Given** 表中已有工具，**When** admin 打开 `/console/tools`，**Then** 每行展示 ID、标题、介绍、URL。
2. **Given** admin 打开某工具编辑页，**When** 页面加载完成，**Then** 表单预填当前标题、介绍、URL，并显示只读 ID。
3. **Given** 访问不存在的工具 ID，**When** admin 打开编辑页，**Then** 返回 404。

---

## Edge Cases

- 公开列表不按语言过滤；空表显示空状态。
- 删除需要确认；取消确认则数据不变。
- 未登录用户不能进入 `/console/tools`（沿用现有控制台登录保护）。
- URL 含首尾空格时先去掉空格再校验。
- 介绍允许较长纯文本；本功能不提供 Markdown 渲染。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统 MUST 将工具持久化为仅含 ID、标题、介绍、URL 的记录。
- **FR-002**: 系统 MUST 在创建工具时自动生成唯一 ID，管理员 MUST NOT 手工指定 ID。
- **FR-003**: 公开 `/[lang]/tools` MUST 从 tools 记录读取并展示全部工具的标题与介绍。
- **FR-004**: 公开列表 MUST 仅通过「开始使用」在新标签打开工具 URL；卡片其它区域 MUST NOT 链到详情页。
- **FR-005**: 系统 MUST 移除 `/[lang]/tools/[toolId]` 详情页；访问该地址 MUST 返回 404。
- **FR-006**: 公开列表 MUST NOT 再展示 logo、tags、功能特性或详情正文。
- **FR-007**: 标题与介绍 MUST 为单语文案；切换站点语言 MUST NOT 更换工具标题或介绍。
- **FR-008**: `/console/tools` 及其新建、编辑页 MUST 仅允许 `sysrole=admin` 访问；非管理员 MUST 被重定向到 `/console`。
- **FR-009**: 管理员 MUST 能在控制台列出、创建、编辑、删除工具。
- **FR-010**: 创建与编辑时，标题、介绍、URL MUST 为去空格后的非空值；URL MUST 为 http 或 https 绝对地址。
- **FR-011**: 工具写接口 MUST 拒绝非管理员请求。
- **FR-012**: 迁移后 tools 表 MUST 为空，MUST NOT 自动导入旧的写死工具。
- **FR-013**: 控制台首页 MUST 向 admin 提供进入 `/console/tools` 的入口。

### Key Entities

- **工具**：一条可公开展示的外部工具记录。属性：系统生成的 ID、标题、介绍、URL。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 管理员保存一条合法工具后，访客在 1 次刷新内能在 `/[lang]/tools` 看到该工具。
- **SC-002**: 公开列表不再出现旧写死工具；空表时访客看到空状态。
- **SC-003**: 访问任意旧详情地址 100% 得到 404。
- **SC-004**: 非管理员访问工具管理页 100% 无法查看或改写工具数据。
- **SC-005**: 管理员可在一次会话内完成创建、查看、修改、删除各至少一条工具。

## Assumptions

- 非管理员访问工具管理页时，行为与现有 `/console/users`、`/console/approvals` 相同：重定向到 `/console`。
- 删除在编辑页进行，并要求确认。
- 公开列表与控制台列表展示全部工具，本期不分页、不搜索。
- 列表按创建顺序展示（以自动生成的 ID 为序）。
- 标题、介绍、URL 均为必填。
- 现有站点 logo 静态资源可随详情页一并停用。
- 本期不改首页文案，也不把工具列表放到首页。
- 开发继续在 `main` 分支进行。
