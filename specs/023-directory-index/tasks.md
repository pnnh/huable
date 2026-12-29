# Tasks: 目录索引与浏览下推

**Input**: Design documents from `/specs/023-directory-index/`

## Phase 1: Setup

- [x] T001 确认本功能规格与计划已就绪

## Phase 2: Foundational

- [x] T002 新增 `migrations/0014_directory_entries.sql` 与 `src/db/schema.ts` 中的目录条目表
- [x] T003 实现 `src/lib/directory-index.ts` 的回填、同步和删除维护

## Phase 3: User Story 1

- [x] T004 [US1] 让 `src/lib/directory-query.ts` 的目录分页改读目录条目
- [x] T005 [US1] 在文件写路径接入目录条目同步

## Phase 4: User Story 2

- [x] T006 [US2] 让首页默认视图按目录条目分页拼接根目录

## Phase 5: User Story 3

- [x] T007 [US3] 让树展开继续走同一套目录分页，上限 64

## Phase 6: Polish

- [x] T008 补充目录索引测试并运行 `pnpm test`
