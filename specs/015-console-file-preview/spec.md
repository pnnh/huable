# Feature Specification: 控制台文件预览

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-25

**Status**: Draft

**Input**: 在 `/console/files/[fileId]` 为主文件和附件增加预览链接。预览页对文本和常见图片直接渲染，其它文件提供下载。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 预览主文件 (Priority: P1)

文件所有者在文件编辑页看到主文件的预览链接，打开后进入预览页。Markdown 按公开文件页同样渲染，纯文本按原文显示，常见图片直接显示。其它类型视为二进制，只提供下载按钮。未发布、草稿和私有文件也可由所有者预览。

**Why this priority**: 编辑前需要先看到当前主文件内容。

**Independent Test**: 打开一篇 Markdown 的编辑页，点击预览，看到渲染后的正文；打开一张图片，预览页直接显示图片；打开非文本非图片文件，预览页只有下载按钮。

**Acceptance Scenarios**:

1. **Given** 所有者打开文件编辑页，**When** 查看主文件区域，**Then** 看到预览链接。
2. **Given** 主文件是 Markdown，**When** 打开预览页，**Then** 正文按 Markdown 渲染。
3. **Given** 主文件是纯文本，**When** 打开预览页，**Then** 按原文显示。
4. **Given** 主文件是常见图片，**When** 打开预览页，**Then** 直接显示该图片。
5. **Given** 主文件是其它类型，**When** 打开预览页，**Then** 不渲染内容，只提供下载按钮。
6. **Given** 文件尚未公开发布，**When** 所有者打开预览页，**Then** 仍可预览或下载。

---

### User Story 2 - 预览附件 (Priority: P1)

所有者在附件列表中为每个附件看到预览链接。预览规则与主文件相同：文本和常见图片直接渲染，其它类型提供下载。

**Why this priority**: 附件同样需要在发布前核对内容。

**Independent Test**: 给文件上传一张图片附件和一个非图片附件，分别打开预览，前者显示图片，后者只提供下载。

**Acceptance Scenarios**:

1. **Given** 文件已有附件，**When** 所有者查看附件列表，**Then** 每个附件旁有预览链接。
2. **Given** 附件是文本或常见图片，**When** 打开该附件预览页，**Then** 按对应方式渲染。
3. **Given** 附件是其它类型，**When** 打开该附件预览页，**Then** 只提供下载按钮。

---

## Edge Cases

- 非所有者访问预览页或下载地址时不可见。
- SVG 不作为图片渲染，按二进制提供下载。
- 预览页可返回文件编辑页。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 文件编辑页必须为主文件提供预览链接。
- **FR-002**: 文件编辑页必须为每个附件提供预览链接。
- **FR-003**: 预览页必须按公开文件页的规则渲染 Markdown、纯文本和常见图片。
- **FR-004**: 其它类型必须视为二进制，并提供下载按钮。
- **FR-005**: 所有者必须能预览尚未公开发布的文件及其附件。
- **FR-006**: 非所有者不得查看预览内容或下载文件。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 所有者可从编辑页一次点击打开主文件或附件预览。
- **SC-002**: 文本和常见图片在预览页 100% 直接可见。
- **SC-003**: 其它类型在预览页 100% 只提供下载。
- **SC-004**: 非所有者访问预览页 100% 失败。

## Assumptions

- 常见图片与公开页相同：PNG、JPEG、WebP、GIF。
- 预览页使用控制台当前语言。
- 不改变公开文件页。
