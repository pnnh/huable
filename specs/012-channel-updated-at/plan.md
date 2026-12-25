# Implementation Plan: 频道更新时间

**Branch**: `main` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

给 `channels` 增加 `updated_at`。迁移用 `created_at` 回填。频道新建、保存、发布、审核、成功更换头像时刷新该字段。文件写路径不改。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有 Drizzle、频道保存与头像接口

**Storage**: SQLite / D1 `channels.updated_at`

**Testing**: Vitest；`pnpm test`

**Constraints**: 不新增依赖；文件变更不碰频道更新时间

## Constitution Check

- 产物使用简体中文
- 不引入新依赖

## Project Structure

```text
src/db/schema.ts
migrations/0011_channel_updated_at.sql
src/app/console/(app)/channels/[channelId]/page.tsx
src/app/console/api/channels/[channelId]/publish/route.ts
src/app/console/api/approvals/[eventId]/route.ts
src/app/console/api/channel/avatar/[channelId]/route.ts
```

## Complexity Tracking

无宪法违规。
