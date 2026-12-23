# Tasks: 数据库工具目录

**Input**: Design documents from `/specs/011-db-tools-catalog/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: 规格未要求 TDD；实现后补路由与组件测试。

**Organization**: 按用户故事分组。

## Format: `[ID] [P?] [Story] Description`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 确认迁移与现有控制台结构可承接新表

- [X] T001 在 `migrations/meta/_journal.json` 登记 `0010_tools`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 建表、校验与 admin 守卫，所有故事都依赖

- [X] T002 在 `src/db/schema.ts` 增加仅含 id/title/intro/url 的 `tools` 表
- [X] T003 编写 `migrations/0010_tools.sql` 与 `migrations/meta/0010_snapshot.json`
- [X] T004 [P] 在 `src/lib/tool-url.ts` 实现标题/介绍/URL 校验
- [X] T005 [P] 在 `src/app/console/api/_auth.ts` 增加 admin 校验
- [X] T006 应用迁移：`pnpm migrate`

**Checkpoint**: 空表可用，校验与权限函数就绪

---

## Phase 3: User Story 1 - 浏览公开工具列表 (Priority: P1) 🎯 MVP

**Goal**: 公开列表读库，去掉详情页和旧字段展示

**Independent Test**: 空表时 `/zh/tools` 为空状态；插入一行后列表显示标题介绍；`/[lang]/tools/basex` 为 404

- [X] T007 [US1] 改写 `src/app/[lang]/tools/page.tsx` 从 `tools` 表读取
- [X] T008 [P] [US1] 简化 `src/components/ToolCard.tsx` 与 `src/components/ToolGrid.tsx`
- [X] T009 [US1] 删除 `src/app/[lang]/tools/[tool]/page.tsx` 与 `src/data/tools.ts`
- [X] T010 [P] [US1] 更新 `src/components/ToolGrid.test.tsx` 与空状态文案

**Checkpoint**: 公开列表只展示库中工具

---

## Phase 4: User Story 2 - 管理员维护工具 (Priority: P1)

**Goal**: admin 可创建、编辑、删除工具

**Independent Test**: admin 创建后公开列表可见；普通用户进不了 `/console/tools`

- [X] T011 [US2] 实现 `src/app/console/api/tools/route.ts` 的 GET/POST
- [X] T012 [US2] 实现 `src/app/console/api/tools/[toolId]/route.ts` 的 GET/PATCH/DELETE
- [X] T013 [US2] 实现 `src/app/console/(app)/tools/new/page.tsx` 与编辑页、表单组件
- [X] T014 [US2] 在 `src/app/console/(app)/page.tsx` 增加 admin 入口
- [X] T015 [P] [US2] 增加中英文案到 `src/locales/zh.json` 与 `src/locales/en.json`
- [X] T016 [US2] 增加 API 测试 `src/app/console/api/tools/route.test.ts`

**Checkpoint**: CRUD 写路径可用

---

## Phase 5: User Story 3 - 只读查看单条工具 (Priority: P2)

**Goal**: 列表与编辑页展示四个字段

**Independent Test**: 列表和编辑页能看到 ID、标题、介绍、URL

- [X] T017 [US3] 实现 `src/app/console/(app)/tools/page.tsx` 列表
- [X] T018 [US3] 编辑页展示只读 ID，缺失记录 404

**Checkpoint**: 查与改在同一控制台闭环

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T019 删除不再使用的 `public/images/*/logo.png`
- [X] T020 运行 `pnpm test` 与 `pnpm build`
- [X] T021 按 `quickstart.md` 做浏览器验证

---

## Dependencies & Execution Order

- Setup → Foundational → US1 与 US2 都依赖表
- US1 公开列表依赖建表；US2 依赖 API
- US3 依赖列表页与编辑页
- Polish 最后

## Parallel Opportunities

- T004 与 T005 可并行
- T008 与 T010 可并行
- T015 可与页面实现并行

## Implementation Strategy

先打通表和公开空列表，再做 admin CRUD，最后删旧资源和验证。
