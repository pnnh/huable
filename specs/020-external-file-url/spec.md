# Feature Specification: 外部 URL 文件与附件

**Feature Branch**: `main`（按既有约定直接在 main 开发，不另开 git 分支）

**Created**: 2026-12-25

**Status**: Draft

**Input**: 控制台用户可以通过 URL 添加文件和附件。生产环境只接受指定主域及其子域的 https 地址。带 URL 的笔记只提供下载。

## Clarifications

### Session 2026-12-25

- 已确认分页大小、删除规则、URL 白名单、SVG 展示和导入边界，无剩余澄清项。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 通过 URL 添加文件 (P1)

用户从新建入口选择通过 URL 添加，填写文件名、URL、类型和大小后创建文件。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 用户从新建入口选择通过 URL 添加，填写文件名、URL、类型和大小后创建文件。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 合法白名单 URL 可以创建文件。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 非白名单或生产环境非 https 地址被拒绝。
### User Story 2 - 编辑 URL 文件和附件 (P1)

用户可以修改 URL 文件的地址、类型和大小，也可以为附件填写 URL。

**Why this priority**: 这是本功能的核心用户价值。

**Independent Test**: 用户可以修改 URL 文件的地址、类型和大小，也可以为附件填写 URL。

**Acceptance Scenarios**:

1. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 编辑 URL 后文件回到草稿。
2. **Given** 前置条件成立，**When** 用户执行该操作，**Then** 带 URL 的笔记预览只提供下载。

### Edge Cases

- 空结果、超长搜索词、非空目录删除、非法 URL 均需给出明确失败或空状态。
- `.keep` 不出现在公开列表，也不作为可勾选文件。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系统 MUST 支持手工新建和编辑 URL 文件与 URL 附件。
- **FR-002**: 生产环境 MUST 只接受 huable.xyz、weable.xyz、calieo.xyz、sfx.xyz 及其子域的 https URL。
- **FR-003**: 开发环境 MUST 允许上述主机的 http URL。
- **FR-004**: 带 URL 的笔记 MUST 只提供下载，不得拉取远程正文。
- **FR-005**: 本地文件与 URL 文件 MUST 互斥；已有本地文件不得改成 URL 文件。

### Key Entities

- **文件**：包含路径、类型、大小、审核状态，以及可选外部地址。
- **目录**：由文件路径前缀形成的虚拟目录。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 用户可以不依赖外部脚本完成一次 URL 文件创建。

## Assumptions

- 沿用现有登录、审核和频道归属规则。
- 不在本次把 seicons 的尺寸调整、复制和格式转换搬进 huable。
- 生产导入脚本默认不自动执行，需单独确认后再跑。
