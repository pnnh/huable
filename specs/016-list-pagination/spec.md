# Feature Specification: 列表分页与查询下推

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-25

**Status**: Draft

**Input**: 访客和控制台用户在文件数量增长后，仍能按目录浏览、搜索和翻页。公开页和控制台页的分页大小统一为 16。列表、搜索和计数不再一次性加载全部文件。

## Clarifications

### Session 2026-12-25

- 已确认分页大小、删除规则、URL 白名单、SVG 展示和导入边界，无剩余澄清项。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 按目录分页浏览 (P1)

用户打开首页、公开频道目录、控制台频道文件页或私有空间时，每页最多看到 16 条，并可翻页。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 用户打开首页、公开频道目录、控制台频道文件页或私有空间时，每页最多看到 16 条，并可翻页。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 打开含超过 16 条的目录，只看到 16 条并出现翻页。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 翻到下一页后看到后续条目。
### User Story 2 - 搜索与计数不再全量加载 (P1)

首页搜索、频道文件计数和控制台计数在大量文件下仍可完成。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 首页搜索、频道文件计数和控制台计数在大量文件下仍可完成。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 首页搜索只展示当前页结果。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 频道列表和控制台显示正确文件数量。

### Edge Cases

- 空结果、超长搜索词、非空目录删除、非法 URL 均需给出明确失败或空状态。
- `.keep` 不出现在公开列表，也不作为可勾选文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 公开页和控制台页分页大小 MUST 为 16。
- **FR-002**: 目录浏览、搜索、计数 MUST 只读取当前页或聚合结果所需数据。
- **FR-003**: 搜索词超过系统允许长度时 MUST 截断后继续搜索。

### Key Entities

- **文件**：包含路径、类型、大小、审核状态，以及可选外部地址。
- **目录**：由文件路径前缀形成的虚拟目录。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 用户在常规网络下打开含大量文件的目录页，能在一次操作中看到第一页。
- **SC-002**: 分页列表每页不超过 16 条。

## Assumptions

- 沿用现有登录、审核和频道归属规则。
- 不在本次把 seicons 的尺寸调整、复制和格式转换搬进 huable。
- 生产导入脚本默认不自动执行，需单独确认后再跑。
