# Feature Specification: 计数与空目录维护

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-29

**Status**: Draft

**Input**: 频道文件数和空目录删除在 10 万级文件下仍可完成，并且不再为判断目录是否为空而读出整棵子树。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 查看频道文件数 (Priority: P1)

访客在频道列表、所有者在控制台频道列表中看到正确的文件数量。

**Why this priority**: 频道计数目前会扫描大频道的全部文件。

**Independent Test**: 给频道放入已知数量的非 `.keep` 文件后，列表显示该数量。

**Acceptance Scenarios**:

1. **Given** 公开频道有已发布文件，**When** 访客打开频道列表，**Then** 看到该频道的已发布文件数。
2. **Given** 所有者频道含草稿和已发布文件，**When** 所有者打开控制台频道列表，**Then** 看到该频道全部非 `.keep` 文件数。
3. **Given** `.keep`，**When** 统计文件数，**Then** 不计入。

### User Story 2 - 只能删除空目录 (Priority: P1)

目录下还有文件或子目录时，删除被拒绝。只剩占位文件或已无条目时，可以删除。

**Why this priority**: 现有检查会把目录下全部文件读入内存。

**Independent Test**: 非空目录删除失败；清空后可删除。

**Acceptance Scenarios**:

1. **Given** 目录下还有文件或子目录，**When** 用户删除该目录，**Then** 删除失败且目录仍在。
2. **Given** 目录只剩 `.keep` 或已无条目，**When** 用户删除该目录，**Then** 目录被删除。

### Edge Cases

- 文件增删和审核变化后，频道文件数保持正确。
- 深层非空目录不能被当成空目录删除。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 频道列表 MUST 显示正确的文件数量，且不把 `.keep` 计入。
- **FR-002**: 公开频道列表 MUST 只统计已审核文件。
- **FR-003**: 系统 MUST 拒绝删除仍含文件或子目录的目录。
- **FR-004**: 判断目录是否可删时 MUST NOT 依赖读出该目录下的全部文件内容。

### Key Entities

- **频道**：展示文件数量。
- **目录**：由文件路径形成的虚拟目录。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 频道列表上的文件数与实际可统计文件一致。
- **SC-002**: 非空目录删除失败率为 100%。

## Assumptions

- 沿用 018 的空目录删除规则。
- 生产库迁移与发版分开执行，本次不写生产库。
- 生产环境不再逐条记录每次查询文本。
