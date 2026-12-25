# Tasks: 频道更新时间

**Input**: Design documents from `/specs/012-channel-updated-at/`

**Prerequisites**: plan.md, spec.md

**Tests**: 规格未要求 TDD；实现后补发布路由断言。

## Phase 1: Setup

- [X] T001 在 `migrations/meta/_journal.json` 登记 `0011_channel_updated_at`

## Phase 2: Foundational

- [X] T002 在 `src/db/schema.ts` 为 `channels` 增加 `updatedAt`
- [X] T003 编写 `migrations/0011_channel_updated_at.sql` 与 `migrations/meta/0011_snapshot.json`
- [X] T004 应用迁移：`pnpm migrate`

## Phase 3: User Story 1 - 记录频道更新时间 (Priority: P1)

- [X] T005 [US1] 新建/保存频道时写入 `updatedAt`：`src/app/console/(app)/channels/[channelId]/page.tsx`
- [X] T006 [US1] 发布频道时刷新 `updatedAt`：`src/app/console/api/channels/[channelId]/publish/route.ts`
- [X] T007 [US1] 审核频道时刷新 `updatedAt`：`src/app/console/api/approvals/[eventId]/route.ts`
- [X] T008 [US1] 成功更换头像后刷新 `updatedAt`：`src/app/console/api/channel/avatar/[channelId]/route.ts`
- [X] T009 [US1] 更新依赖频道插入的测试夹具，并在发布测试中断言 `updatedAt` 被刷新
