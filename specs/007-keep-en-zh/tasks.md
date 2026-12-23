# Tasks: 精简为中英双语（移除西班牙语与法语）

**Input**: Design documents from `/specs/007-keep-en-zh/`

**Prerequisites**: [plan.md](./plan.md)（必需）、[spec.md](./spec.md)（必需，用户故事）、[research.md](./research.md)、[data-model.md](./data-model.md)、[quickstart.md](./quickstart.md)

**Tests**: spec.md 未明确要求 TDD/新增自动化测试；仅包含对现有测试文件的同步更新，以及各用户故事对应的 quickstart.md 手动验证任务。

**Organization**: 任务按用户故事分组，以便每个故事可以被独立验证。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行执行（不同文件、无依赖）
- **[Story]**: 该任务所属的用户故事（US1/US2/US3/US4）
- 描述中包含确切文件路径

## Path Conventions

单体 Next.js 仓库，路径均基于仓库根目录 `src/`（见 [plan.md](./plan.md) 的 Project Structure）。

---

## Phase 1: Setup

**Purpose**: 记录基线状态，作为本功能改动前后的对比基准

- [X] T001 运行 `pnpm test` 确认基线测试全部通过（改动前基准，对应 [quickstart.md](./quickstart.md) 前置条件）

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 收缩受支持语言集合的核心配置——由于语言切换下拉框、`generateStaticParams`、根路径自动语言检测均已是基于
`supportedLanguages`/`LangKey` 的数据驱动实现（见 [research.md](./research.md) 决策 1-3），本阶段完成后用户故事的
行为会自动生效，无需在各页面单独编码

**⚠️ CRITICAL**: 本阶段完成前不得开始任何用户故事的验证

- [X] T002 更新 [src/lib/language.ts](../../src/lib/language.ts)：移除 `langEs`/`langFr` 常量、`LangKey` 联合类型中对应的 2 个分支、`supportedLanguages` 数组中对应的 2 项，仅保留 `en`/`zh`，`defaultLanguage` 保持 `en`（FR-001、FR-007）
- [X] T003 [P] 更新 [src/lib/i18n.ts](../../src/lib/i18n.ts)：移除 `es`/`fr` 对应的 2 个 `import` 语句与 `locales` 映射条目（依赖 T002 收缩后的 `LangKey`）
- [X] T004 [P] 删除 [src/locales/es.json](../../src/locales/es.json)、[src/locales/fr.json](../../src/locales/fr.json)（FR-002）
- [X] T005 [P] 更新 [src/components/NotesTreeTable.tsx](../../src/components/NotesTreeTable.tsx)：`DATE_LOCALE` 映射中移除 `es`/`fr` 2 个条目
- [X] T006 [P] 更新 [src/data/tools.ts](../../src/data/tools.ts)：每个工具条目的 `name`/`description`/`features`/`detail` 字段中移除 `es`/`fr` 键（FR-002）
- [X] T007 [P] 更新 [src/data/privacy.ts](../../src/data/privacy.ts)：`privacyContent` 中移除 `es`/`fr` 对应的内容块（FR-002）

**Checkpoint**：受支持语言集合已收缩为 2 种，下拉框、路由生成、旧 URL 404、浏览器自动检测应已自动生效

---

## Phase 3: User Story 1 - 语言切换入口只展示英语和简体中文 (Priority: P1) 🎯 MVP

**Goal**: 站内任意页面的语言切换下拉框只展示英语、简体中文 2 个选项

**Independent Test**: 打开首页/工具详情页，展开语言切换下拉框，确认只有 2 个选项且切换后文案正确

### Implementation for User Story 1

- [X] T008 [US1] 按 [quickstart.md](./quickstart.md) 场景一手动验证：首页、工具详情页（如 `/en/tools/basex`）的语言切换下拉框均只展示 2 个选项，切换到 `zh` 后文案正确且无西语/法语界面文案残留（SC-001）

**Checkpoint**：User Story 1 应可独立验证通过

---

## Phase 4: User Story 4 - 工具介绍文案与中英双语一致 (Priority: P1)

**Goal**: 工具介绍只提供英语与简体中文，语言支持描述改为仅支持中英两种语言

**Independent Test**: 打开英语与简体中文的工具详情页，确认介绍为对应语言，且不再声称支持 4 种语言或列出西班牙语/法语

### Implementation for User Story 4

- [X] T009 [US4] 更新 [src/data/tools.ts](../../src/data/tools.ts)：将英语与简体中文文案中“4 languages / 4 种语言 / 西班牙语 / 法语”等描述改为仅支持中文与英文（FR-008）
- [X] T010 [US4] 按 [quickstart.md](./quickstart.md) 场景四手动验证：`/en/tools/basex`、`/en/tools/timeis`、`/zh/tools/basex`、`/zh/tools/timeis` 的语言支持描述只提及中文与英文（SC-005）

**Checkpoint**：User Story 4 应可独立验证通过

---

## Phase 5: User Story 2 - 访问已下线语言的旧链接得到标准 404 (Priority: P2)

**Goal**: 访问 `/es/`、`/fr/...` 等旧 URL 均返回标准 404，不做重定向

**Independent Test**: 直接访问上述 URL，确认返回 404，且与访问任意从未支持过的语言前缀（如 `/xx/`）表现一致

### Implementation for User Story 2

- [X] T011 [US2] 按 [quickstart.md](./quickstart.md) 场景二手动验证（`curl -o /dev/null -w "%{http_code}"`）：`/es/`、`/fr/tools/basex`、`/es/channels` 与对照组 `/xx/` 均返回 `404`，且无重定向（SC-002）

**Checkpoint**：User Story 2 应可独立验证通过

---

## Phase 6: User Story 3 - 浏览器自动语言检测优雅降级 (Priority: P3)

**Goal**: 浏览器首选语言为西班牙语或法语时，访问根路径被自动导向英语版本

**Independent Test**: 设置 `Accept-Language` 为 `es`/`fr`/`zh-CN`/`en`，访问 `/`，确认西语/法语/英语导向 `/en/`，简体中文导向 `/zh/`

### Implementation for User Story 3

- [X] T012 [US3] 按 [quickstart.md](./quickstart.md) 场景三手动验证（`curl -H "Accept-Language: ..."`）：`es`/`fr` 重定向到 `/en/`，`zh-CN` 重定向到 `/zh/`，`en` 重定向到 `/en/`（SC-004）

**Checkpoint**：全部用户故事应均可独立验证通过

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: 同步更新引用了已下线语言的测试与文档，确认整体无回归

- [X] T013 [P] 更新 [src/lib/language.test.ts](../../src/lib/language.test.ts)：语言数量改为 2，移除对 `es`/`fr` 的正向断言，仅覆盖 `en`/`zh`（FR-011）
- [X] T014 [P] 更新 [src/lib/i18n.test.ts](../../src/lib/i18n.test.ts)：移除以 `fr` 作为测试输入的用例，改为覆盖 `en`/`zh`（FR-011）
- [X] T015 [P] 更新 [src/components/ToolGrid.test.tsx](../../src/components/ToolGrid.test.tsx)：测试数据中移除 `es`/`fr` 字段（FR-011）
- [X] T016 [P] 更新 [e2e/public-home.spec.ts](../../e2e/public-home.spec.ts)：根路径重定向断言从 `en|es|fr|zh` 改为 `en|zh`（FR-011）
- [X] T017 [P] 更新 [README.md](../../README.md)：语言数量/列表说明更新为 2 种（`en`、`zh`）
- [X] T018 按 [quickstart.md](./quickstart.md) 场景五运行 `pnpm test` 与 `pnpm build`，确认全部通过、无 TypeScript 报错、无回归（SC-003）

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**：无依赖，可立即开始
- **Foundational (Phase 2)**：依赖 Setup 完成；阻塞所有用户故事的验证
- **User Stories (Phase 3-6)**：均依赖 Foundational 完成；US4 的文案改写依赖 T006 已删除 `es`/`fr` 字段
- **Polish (Phase 7)**：依赖所需的用户故事验证完成

### User Story Dependencies

- **User Story 1 (P1)**：依赖 Foundational（Phase 2）
- **User Story 4 (P1)**：依赖 Foundational 中的 T006；可与 US1 并行验证
- **User Story 2 (P2)**：依赖 Foundational（Phase 2）
- **User Story 3 (P3)**：依赖 Foundational（Phase 2）

### Parallel Opportunities

- T003、T004、T005、T006、T007 可在 T002 之后并行
- T013、T014、T015、T016、T017 可并行

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. Validate 下拉框只剩中英

### Incremental Delivery

1. Setup + Foundational → 语言集合已收缩为 2 种
2. US1 + US4 → 入口与工具文案一致
3. US2 + US3 → 旧链接 404 与自动检测降级
4. Polish → 测试与文档同步

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- 宪法修订（语言列表改为 2 种）是实现完成后的独立收尾项，不列入本 tasks.md
