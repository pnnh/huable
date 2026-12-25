# Tasks: 频道文件批量操作与搜索

**Input**: Design documents from `/specs/014-channel-files-batch/`

**Prerequisites**: plan.md, spec.md

**Tests**: 为批量发布/删除补路由测试。

## Phase 1: Setup

- [X] T001 增加中英文文案：批量删除、确认提示、全选本页

## Phase 2: Foundational

- [X] T002 在 `src/lib/file-batch.ts` 实现按频道校验的批量发布与删除
- [X] T003 新增 `src/app/console/api/files/batch-publish/route.ts`
- [X] T004 新增 `src/app/console/api/files/batch-delete/route.ts`
- [X] T005 补 `batch-publish` 与 `batch-delete` 路由测试

## Phase 3: User Story 1 - 勾选并批量发布或删除文件 (Priority: P1)

- [X] T006 [US1] 扩展 `src/components/FilesTreeTable.tsx`，仅文件行可勾选，表头全选当前可见文件
- [X] T007 [US1] 新增 `src/components/ChannelFilesManager.tsx`，提供批量按钮与二次确认
- [X] T008 [US1] 改 `src/app/console/(app)/channels/[channelId]/files/page.tsx` 接入勾选与批量操作

## Phase 4: User Story 2 - 在频道内搜索文件 (Priority: P1)

- [X] T009 [US2] 频道文件页按 `q` 搜索当前频道文件，按更新时间倒序分页
- [X] T010 [US2] 搜索结果展示文件名、目录、时间和勾选，并支持同样的批量操作

## Phase 5: Polish

- [X] T011 运行 `pnpm test`，并打开频道文件页核对目录树、搜索和批量操作
