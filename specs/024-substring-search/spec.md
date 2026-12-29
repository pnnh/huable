# Feature Specification: 子串搜索索引

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-29

**Status**: Draft

**Input**: 首页、公开频道和控制台搜索在 10 万级文件下，仍按完整路径和正文做子串匹配，并按更新时间倒序分页。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 搜索深层文件 (Priority: P1)

访客在首页或公开频道输入关键词后，看到匹配的已发布文件，包括路径中间的片段。

**Why this priority**: 现有搜索语义必须保留，同时不能每次扫描全部文件。

**Independent Test**: 搜索 `arrow` 能命中 `IconTargetArrow.svg`；结果按更新时间倒序，每页 16 条。

**Acceptance Scenarios**:

1. **Given** 已发布文件的完整路径或正文包含搜索词，**When** 用户搜索，**Then** 该文件出现在结果中。
2. **Given** 搜索词是文件名中间的片段，**When** 用户搜索，**Then** 该文件仍能被找到。
3. **Given** 搜索结果超过 16 条，**When** 用户翻页，**Then** 看到后续结果且搜索词保留。
4. **Given** `.keep` 或未审核文件，**When** 公开搜索，**Then** 这些文件不出现。

### User Story 2 - 短搜索词保持现有结果 (Priority: P2)

搜索词少于 3 个字符时，结果仍按子串匹配，不因索引限制漏掉现有结果。

**Why this priority**: 现有搜索允许短词，图标目录里也常见短片段。

**Independent Test**: 搜索 2 个字符的路径片段，结果与按完整路径/正文子串匹配一致。

**Acceptance Scenarios**:

1. **Given** 搜索词少于 3 个字符，**When** 用户搜索，**Then** 仍返回路径或正文包含该词的文件。

### Edge Cases

- 空结果、超长搜索词截断后继续搜索。
- 文件改名、改正文或删除后，搜索结果与现状一致。
- 控制台搜索只返回当前空间内的文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 搜索 MUST 匹配完整路径和正文中的子串。
- **FR-002**: 搜索结果 MUST 按更新时间倒序，每页 16 条。
- **FR-003**: 公开搜索 MUST 只包含已审核文件和已审核频道，且排除 `.keep`。
- **FR-004**: 搜索结果 MUST 展示文件名、所在目录或频道，以及更新时间。
- **FR-005**: 文件路径、正文或删除变化后，搜索结果 MUST 与文件现状一致。

### Key Entities

- **文件**：搜索对象，包含路径、正文、审核状态和更新时间。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 用户搜索路径中间片段时，能在一次操作中看到第一页结果。
- **SC-002**: 搜索结果与按完整路径和正文做子串匹配的结果一致。
- **SC-003**: 每页搜索结果不超过 16 条。

## Assumptions

- 沿用 013/017 已确认的搜索范围和展示字段。
- 少于 3 个字符的搜索词继续使用子串匹配，以保持现有结果。
- 生产库迁移与发版分开执行，本次不写生产库。
