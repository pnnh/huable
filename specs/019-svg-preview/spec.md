# Feature Specification: 已审核 SVG 预览

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-25

**Status**: Draft

**Input**: 已审核的 SVG 可直接显示，并保留下载。未审核 SVG 在控制台预览中只提供下载。

## Clarifications

### Session 2026-12-25

- 已确认分页大小、删除规则、URL 白名单、SVG 展示和导入边界，无剩余澄清项。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 查看已审核 SVG (P1)

访客打开已审核 SVG 时直接看到图像，并可下载。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 访客打开已审核 SVG 时直接看到图像，并可下载。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 已审核 SVG 公开页显示图像和下载。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 未审核 SVG 的所有者预览页只提供下载。

### Edge Cases

- 空结果、超长搜索词、非空目录删除、非法 URL 均需给出明确失败或空状态。
- `.keep` 不出现在公开列表，也不作为可勾选文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 已审核且类型为 SVG 的文件 MUST 以图像方式显示，并提供下载。
- **FR-002**: 未审核 SVG 在控制台预览 MUST 只提供下载。
- **FR-003**: SVG 下载响应 MUST 作为附件返回。

### Key Entities

- **文件**：包含路径、类型、大小、审核状态，以及可选外部地址。
- **目录**：由文件路径前缀形成的虚拟目录。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 已审核 SVG 公开页无需先下载即可看到图像。

## Assumptions

- 沿用现有登录、审核和频道归属规则。
- 不在本次把 seicons 的尺寸调整、复制和格式转换搬进 huable。
- 生产导入脚本默认不自动执行，需单独确认后再跑。
