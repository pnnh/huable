# Tasks: 控制台文件空间与主文件模型

**Input**: Design documents from `/specs/009-console-file-spaces/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: 规格未要求先写测试；实现后补关键路径测试并跑现有测试。

## Phase 1: Setup

- [x] T001 创建 `src/lib/file-path.ts`、`src/lib/file-limits.ts`、`src/lib/file-tree.ts`
- [x] T002 更新 README 中与本 feature 相关的控制台说明

## Phase 2: Foundational

- [x] T003 重写 `src/db/schema.ts`：`files`、`file_attachments`，审批事件改 `file_id`
- [x] T004 新增 `migrations/0009_files.sql` 与 journal/snapshot，丢弃旧 notes 表
- [x] T005 扩展 `src/lib/storage.ts`，按文件 ID 读写主文件和附件
- [x] T006 实现路径校验、虚拟目录折叠和空间查询辅助函数

## Phase 3: User Story 1 - 先选空间再管理文件 (P1)

- [x] T007 [US1] 改造 `src/app/console/(app)/page.tsx`，列出私有空间和频道
- [x] T008 [US1] 新增私有空间与频道文件树页面
- [x] T009 [US1] 实现 `GET /console/api/files/children`

## Phase 4: User Story 2 - 上传与虚拟目录 (P1)

- [x] T010 [US2] 实现新建文件夹、上传主文件、路径校验
- [x] T011 [US2] 更新上传队列限制为 15MB / 10 / 2
- [x] T012 [US2] 控制台支持新建文件夹和任意文件上传

## Phase 5: User Story 3 - 笔记编辑与附件 (P1)

- [x] T013 [US3] 实现主文件编辑页，支持笔记在线编辑
- [x] T014 [US3] 实现附件上传、列表、删除和数量/重名限制

## Phase 6: User Story 4 - 发布与改空间 (P2)

- [x] T015 [US4] 实现保存、改频道、发布和删除
- [x] T016 [US4] 私有文件发布按钮置灰；频道非空禁止删除
- [x] T017 [US4] 审核列表改为文件与频道

## Phase 7: User Story 5 - 频道名唯一 (P2)

- [x] T018 [US5] 创建和重命名频道时校验同一用户下名称唯一

## Phase 8: Polish

- [x] T019 删除旧 notes 页面与 API，更新中英文文案
- [x] T020 更新/新增测试并运行 `pnpm test` 与 `pnpm build`

## Dependencies

- Phase 2 阻塞全部用户故事
- US1 完成后才能做目录内上传和编辑
- US4 依赖文件保存
- US5 可与 US1 并行

## Implementation Strategy

先落地 schema 与空间浏览，再补上传、编辑、发布和频道约束。
