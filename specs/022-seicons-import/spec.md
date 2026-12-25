# Feature Specification: seicons 一次性导入

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-25

**Status**: Draft

**Input**: 运维人员可以用一次性脚本把 seicons 图标元数据导入 huable。脚本不属于平台日常功能。导入后频道描述留空，文件为已审核外链文件。

## Clarifications

### Session 2026-12-25

- 已确认分页大小、删除规则、URL 白名单、SVG 展示和导入边界，无剩余澄清项。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 导入图标元数据 (P1)

脚本按图标库创建频道，并把图标写成频道内已审核 URL 文件。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 脚本按图标库创建频道，并把图标写成频道内已审核 URL 文件。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 演练模式能输出将要导入的频道和文件数量。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 重复执行不会产生重复文件。

### Edge Cases

- 空结果、超长搜索词、非空目录删除、非法 URL 均需给出明确失败或空状态。
- `.keep` 不出现在公开列表，也不作为可勾选文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 脚本 MUST 以管理员身份导入。
- **FR-002**: 每个图标库 MUST 对应一个描述为空的已审核频道。
- **FR-003**: 每个图标 MUST 写成已审核 URL 文件，不复制对象存储内容。
- **FR-004**: 脚本 MUST 可重复执行。

### Key Entities

- **文件**：包含路径、类型、大小、审核状态，以及可选外部地址。
- **目录**：由文件路径前缀形成的虚拟目录。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 脚本可在不写入的情况下完成一次演练统计。

## Assumptions

- 沿用现有登录、审核和频道归属规则。
- 不在本次把 seicons 的尺寸调整、复制和格式转换搬进 huable。
- 生产导入脚本默认不自动执行，需单独确认后再跑。
