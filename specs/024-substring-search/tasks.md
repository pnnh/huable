# Tasks: 子串搜索索引

**Input**: Design documents from `/specs/024-substring-search/`

## Phase 1: Setup

- [x] T001 确认本功能规格与计划已就绪

## Phase 2: Foundational

- [x] T002 新增 `migrations/0015_files_fts.sql`
- [x] T003 实现 `src/lib/search-index.ts` 的回填与同步

## Phase 3: User Story 1

- [x] T004 [US1] 让 `searchFilesPage` 对不少于 3 个字符的搜索词走搜索索引
- [x] T005 [US1] 在文件写路径同步搜索索引

## Phase 4: User Story 2

- [x] T006 [US2] 短搜索词继续使用子串匹配

## Phase 5: Polish

- [x] T007 补充搜索索引测试并运行 `pnpm test`
