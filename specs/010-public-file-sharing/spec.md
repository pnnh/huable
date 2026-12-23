# Feature Specification: 公开文件分享

**Feature Branch**: `010-public-file-sharing`

**Created**: 2026-12-23

**Status**: Draft

**Input**: 在 009 主文件模型之上完成公开站点：按文件 ID 访问、频道虚拟目录树、搜索、附件下载，以及开发与生产一致的审批可见性。

## Clarifications

### Session 2026-12-23

- Q: 公开地址？ → A: 文件 `/[lang]/files/[id]`；频道目录 `/[lang]/channels/[channelId]?path=docs/`；附件 `/api/files/[fileId]/attachments/[filename]`。旧 `/[lang]/notes/[id]` 返回 404。
- Q: 首页？ → A: 保持扁平的已发布文件列表。
- Q: 频道页？ → A: 按 Key 前缀展示虚拟目录树。
- Q: `.keep`？ → A: 公开列表永不展示；仅含占位文件的空文件夹不展示；直接用 ID 访问 `.keep` 返回 404。
- Q: 开发与生产可见性？ → A: 一律隐藏未审核通过的频道和文件。
- Q: 搜索？ → A: 匹配 Key 和 `body` 纯文本。笔记正文不写入 `body`。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 浏览已发布文件 (Priority: P1)

访客打开首页，看到已审核通过且所属频道也已通过的文件。未通过审核的文件和频道不会出现。`.keep` 不会出现。

**Why this priority**: 公开分享的入口是首页文件流。

**Independent Test**: 准备一个已通过文件、一个草稿文件和一个 `.keep`，打开首页只看到已通过文件。

**Acceptance Scenarios**:

1. **Given** 某文件及其频道均为已审核，**When** 访客打开首页，**Then** 该文件出现在列表中，链接指向 `/[lang]/files/[id]`。
2. **Given** 文件或频道未审核通过，**When** 访客打开首页，**Then** 该文件不出现。
3. **Given** 频道中存在 `.keep`，**When** 访客打开首页，**Then** `.keep` 不出现。
4. **Given** 访客搜索关键字，**When** Key 或 `body` 包含该关键字，**Then** 对应已发布文件出现在结果中。

---

### User Story 2 - 打开公开文件与附件 (Priority: P1)

访客通过文件 ID 打开详情。Markdown 按 Markdown 渲染，纯文本按文本显示，白名单图片可预览，其它类型提供下载。附件跟随主文件可见性。

**Why this priority**: 分享必须能打开内容和附件。

**Independent Test**: 打开已发布 Markdown，看到渲染结果；打开 `.keep` 或未审核文件得到 404；打开附件得到文件内容。

**Acceptance Scenarios**:

1. **Given** 已发布 `.md` 文件，**When** 访客打开 `/[lang]/files/[id]`，**Then** 看到 Markdown 渲染结果。
2. **Given** 已发布 `.txt` 文件，**When** 访客打开详情，**Then** 按纯文本显示。
3. **Given** 已发布 png/jpg/jpeg/webp/gif，**When** 访客打开详情，**Then** 可预览图片。
4. **Given** 已发布 svg 或其它非白名单类型，**When** 访客打开详情，**Then** 只提供下载，不内联渲染。
5. **Given** `.keep` 或未审核文件 ID，**When** 访客直接访问，**Then** 返回 404。
6. **Given** 已发布主文件的附件，**When** 访客请求附件地址，**Then** 返回附件内容；主文件不可见时附件也 404。
7. **Given** 旧笔记地址 `/[lang]/notes/[id]`，**When** 访客访问，**Then** 返回 404。

---

### User Story 3 - 按目录浏览频道 (Priority: P2)

访客打开已审核频道，按虚拟目录浏览已发布文件。可通过 `path` 进入子目录。空的公开文件夹不展示。

**Why this priority**: 频道是文件的公开组织方式。

**Independent Test**: 频道中有 `docs/a.md` 和 `docs/.keep`，打开频道根目录看到 `docs` 文件夹；进入 `path=docs` 看到 `a.md`，看不到 `.keep`。

**Acceptance Scenarios**:

1. **Given** 已审核频道，**When** 访客打开频道页，**Then** 看到该频道已发布文件形成的目录树。
2. **Given** 未审核频道，**When** 访客打开频道页或频道列表，**Then** 该频道不可见。
3. **Given** 目录 `path=docs`，**When** 访客打开频道页，**Then** 只看到 `docs` 下的已发布条目。
4. **Given** 某文件夹公开可见内容为空，**When** 访客浏览上级目录，**Then** 该空文件夹不出现。

---

## Edge Cases

- 搜索无结果时显示空状态。
- 附件文件名需原样匹配，错误文件名返回 404。
- 私有文件即使知道 ID 也不能公开访问。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 公开文件详情地址必须为 `/[lang]/files/[id]`。
- **FR-002**: 公开频道目录地址必须为 `/[lang]/channels/[channelId]?path=`。
- **FR-003**: 公开附件地址必须为 `/api/files/[fileId]/attachments/[filename]`。
- **FR-004**: 旧 `/[lang]/notes/[id]` 必须返回 404。
- **FR-005**: 首页必须展示扁平的已发布文件列表，并支持按 Key 和 `body` 搜索。
- **FR-006**: 频道页必须按虚拟目录展示已发布文件。
- **FR-007**: 公开页面不得展示 `.keep`，也不得展示仅含占位文件的空文件夹。
- **FR-008**: 直接访问 `.keep` 的文件 ID 必须返回 404。
- **FR-009**: 开发与生产环境都必须同时要求文件和频道已审核通过才公开。
- **FR-010**: 附件必须跟随主文件的公开可见性。
- **FR-011**: Markdown、纯文本和白名单图片按对应方式展示；其它类型只提供下载。
- **FR-012**: SVG 不得作为图片渲染。

## Success Criteria *(mandatory)*

- **SC-001**: 未审核文件和频道在公开页 100% 不可见。
- **SC-002**: `.keep` 在公开列表和直接 ID 访问中 100% 不可见。
- **SC-003**: 访客能从首页一次点击打开已发布文件详情。
- **SC-004**: 已发布主文件的附件在主文件可见时可下载，不可见时 100% 返回 404。

## Assumptions

- 控制台文件管理已由 009 完成。
- 频道列表继续展示已审核频道。
- 不迁移旧笔记公开数据。
