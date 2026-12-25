# Feature Specification: 空目录删除与树展开限制

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-25

**Status**: Draft

**Input**: 控制台用户不能递归删除目录。目录非空时删除被拒绝。目录树展开最多显示 64 条，更多内容需进入目录分页查看。

## Clarifications

### Session 2026-12-25

- 已确认分页大小、删除规则、URL 白名单、SVG 展示和导入边界，无剩余澄清项。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 只能删除空目录 (P1)

目录下还有文件或子目录时，删除被拒绝。只剩占位文件或已无条目时，可以删除空目录。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 目录下还有文件或子目录时，删除被拒绝。只剩占位文件或已无条目时，可以删除空目录。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 非空目录点击删除后目录仍在。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 清空后的空目录可以删除。
### User Story 2 - 树展开限制 (P1)

展开目录时最多看到 64 条子项，超出时底部提示查看更多，点击后进入该目录分页列表。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 展开目录时最多看到 64 条子项，超出时底部提示查看更多，点击后进入该目录分页列表。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 展开超过 64 条的目录只显示 64 条和查看更多。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 展开出来的文件没有复选框。

### Edge Cases

- 空结果、超长搜索词、非空目录删除、非法 URL 均需给出明确失败或空状态。
- `.keep` 不出现在公开列表，也不作为可勾选文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统 MUST 拒绝删除仍含文件或子目录的目录。
- **FR-002**: 目录树展开 MUST 最多返回 64 条，排序与目录列表一致。
- **FR-003**: 展开出的文件 MUST 不可勾选。
- **FR-004**: 当前分页的全选和手动勾选 MUST 只作用于当前分页文件。
- **FR-005**: 批量发布和批量删除一次 MUST 最多处理 16 个文件。

### Key Entities

- **文件**：包含路径、类型、大小、审核状态，以及可选外部地址。
- **目录**：由文件路径前缀形成的虚拟目录。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 非空目录删除失败率为 100%。
- **SC-002**: 展开超大目录时页面不会一次渲染全部子项。

## Assumptions

- 沿用现有登录、审核和频道归属规则。
- 不在本次把 seicons 的尺寸调整、复制和格式转换搬进 huable。
- 生产导入脚本默认不自动执行，需单独确认后再跑。
