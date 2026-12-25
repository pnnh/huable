# Tasks: 首页浏览与搜索

**Input**: Design documents from `/specs/013-homepage-browse-search/`

**Prerequisites**: plan.md, spec.md；012 频道更新时间已完成

**Tests**: 为根目录拼接补单元测试。

## Phase 1: Setup

- [X] T001 确认 012 已提供 `channels.updatedAt`

## Phase 2: Foundational

- [X] T002 在 `src/lib/home-feed.ts` 实现默认视图根目录拼接与排序
- [X] T003 在 `src/lib/home-feed.test.ts` 覆盖频道顺序、频道内顺序、跳过空频道

## Phase 3: User Story 1 - 按书架浏览首页 (Priority: P1)

- [X] T004 [US1] 改 `src/app/[lang]/page.tsx`：无搜索时渲染根目录条目、频道名、文件时间，文件夹链到频道目录

## Phase 4: User Story 2 - 在首页搜索文件 (Priority: P1)

- [X] T005 [US2] 改 `src/app/[lang]/page.tsx`：搜索结果展示文件名、频道、目录前缀，并保留原匹配与分页

## Phase 5: Polish

- [X] T006 运行 `pnpm test`，并打开 `/zh` 核对默认视图与搜索视图
