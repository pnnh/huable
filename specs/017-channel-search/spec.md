# Feature Specification: 公开频道搜索

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-25

**Status**: Draft

**Input**: 访客在公开频道页可以像首页一样搜索该频道内已发布文件。

## Clarifications

### Session 2026-12-25

- 已确认分页大小、删除规则、URL 白名单、SVG 展示和导入边界，无剩余澄清项。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 在频道内搜索文件 (P1)

访客在公开频道页输入关键词后，看到该频道内匹配的已发布文件，并可翻页。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 访客在公开频道页输入关键词后，看到该频道内匹配的已发布文件，并可翻页。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 在已发布频道页搜索存在的文件名，看到对应结果。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 搜索结果只包含当前频道的文件。
3. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 无匹配时看到未找到提示。

### Edge Cases

- 空结果、超长搜索词、非空目录删除、非法 URL 均需给出明确失败或空状态。
- `.keep` 不出现在公开列表，也不作为可勾选文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 公开频道页 MUST 提供搜索。
- **FR-002**: 搜索 MUST 匹配完整路径和正文，并按更新时间倒序分页，每页 16 条。
- **FR-003**: 搜索结果 MUST 展示文件名、所在目录和更新时间。

### Key Entities

- **文件**：包含路径、类型、大小、审核状态，以及可选外部地址。
- **目录**：由文件路径前缀形成的虚拟目录。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 访客可在公开频道页完成一次搜索并打开结果中的文件。

## Assumptions

- 沿用现有登录、审核和频道归属规则。
- 不在本次把 seicons 的尺寸调整、复制和格式转换搬进 huable。
- 生产导入脚本默认不自动执行，需单独确认后再跑。
