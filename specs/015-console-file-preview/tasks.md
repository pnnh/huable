# Tasks: 控制台文件预览

**Input**: Design documents from `/specs/015-console-file-preview/`

**Prerequisites**: plan.md, spec.md

**Tests**: 为控制台内容读取接口补测试。

## Phase 1: Setup

- [x] T001 增加中英文「预览」文案

## Phase 2: Foundational

- [x] T002 新增主文件内容读取接口 `src/app/console/api/files/[fileId]/content/route.ts`
- [x] T003 为附件接口增加所有者可读的 GET：`src/app/console/api/files/[fileId]/attachments/[filename]/route.ts`
- [x] T004 补内容读取路由测试

## Phase 3: User Story 1 - 预览主文件 (Priority: P1)

- [x] T005 [US1] 新增 `src/components/FilePreviewBody.tsx`
- [x] T006 [US1] 新增主文件预览页 `src/app/console/(app)/files/[fileId]/preview/page.tsx`
- [x] T007 [US1] 在 `src/app/console/(app)/files/[fileId]/page.tsx` 增加主文件预览链接

## Phase 4: User Story 2 - 预览附件 (Priority: P1)

- [x] T008 [US2] 新增附件预览页 `src/app/console/(app)/files/[fileId]/preview/attachments/[filename]/page.tsx`
- [x] T009 [US2] 在 `src/components/FileAttachmentPanel.tsx` 为每个附件增加预览链接

## Phase 5: Polish

- [x] T010 运行 `pnpm test`，并打开编辑页、主文件预览和附件预览核对
