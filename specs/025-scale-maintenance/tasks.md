# Tasks: 计数与空目录维护

**Input**: Design documents from `/specs/025-scale-maintenance/`

## Phase 1: Setup

- [x] T001 确认本功能规格与计划已就绪

## Phase 2: Foundational

- [x] T002 新增 `migrations/0016_channel_file_counts.sql` 与 schema 计数字段

## Phase 3: User Story 1

- [x] T003 [US1] 让频道列表读取计数字段，并在文件写路径维护计数

## Phase 4: User Story 2

- [x] T004 [US2] 将空目录删除改为存在性检查

## Phase 5: Polish

- [x] T005 去掉生产环境逐条查询日志
- [x] T006 运行 `pnpm test`
