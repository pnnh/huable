# Feature Specification: 私有空间批量删除

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-25

**Status**: Draft

**Input**: 私有空间提供与频道文件页相同的勾选和批量删除，单次最多删除当前分页内的 16 个文件。

## Clarifications

### Session 2026-12-25

- 已确认分页大小、删除规则、URL 白名单、SVG 展示和导入边界，无剩余澄清项。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 批量删除私有文件 (P1)

用户在私有空间勾选当前分页文件并确认后，这些文件被删除。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 用户在私有空间勾选当前分页文件并确认后，这些文件被删除。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 勾选当前页文件后可以批量删除。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 展开出的文件不能勾选。
3. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 一次提交超过 16 个文件会被拒绝。

### Edge Cases

- 空结果、超长搜索词、非空目录删除、非法 URL 均需给出明确失败或空状态。
- `.keep` 不出现在公开列表，也不作为可勾选文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 私有空间 MUST 支持当前分页文件的勾选和批量删除。
- **FR-002**: 私有空间 MUST 不因此增加搜索或批量发布。
- **FR-003**: 单次批量删除 MUST 最多 16 个文件。

### Key Entities

- **文件**：包含路径、类型、大小、审核状态，以及可选外部地址。
- **目录**：由文件路径前缀形成的虚拟目录。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 用户可在私有空间一次删除当前页选中的文件。

## Assumptions

- 沿用现有登录、审核和频道归属规则。
- 不在本次把 seicons 的尺寸调整、复制和格式转换搬进 huable。
- 生产导入脚本默认不自动执行，需单独确认后再跑。
