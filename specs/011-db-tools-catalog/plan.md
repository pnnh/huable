# Implementation Plan: 数据库工具目录

**Branch**: `main` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/011-db-tools-catalog/spec.md`

## Summary

公开工具列表改为读取 `tools` 表；新增仅 admin 可访问的 `/console/tools` 列表、新建、编辑页及对应写接口。表只保留 `id`、`title`、`intro`、`url`。删除详情页、写死数据和 logo/tags 等旧字段。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: Drizzle ORM、现有控制台鉴权与 i18n

**Storage**: SQLite（开发）/ D1（生产）

**Testing**: Vitest；`pnpm test`、`pnpm build`

**Target Platform**: Cloudflare Workers + 本地 Node 开发

**Project Type**: Web 应用

**Performance Goals**: 工具列表全量读取即可，本期工具数量预期很少

**Constraints**: 不新增 npm 依赖；不导入旧工具；写接口位于 `/console/api`；非 admin 与现有用户/审核页一样重定向

**Scale/Scope**: 公开工具列表、控制台 CRUD、schema 迁移、移除详情页与静态工具数据

## Constitution Check

- 产物使用简体中文
- 不引入新依赖
- 澄清项已由用户确认
- 旧详情 URL 改为 404，与旧笔记 URL 处理一致
- 数据删除（工具记录）需确认后再执行

## Project Structure

### Documentation (this feature)

```text
specs/011-db-tools-catalog/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── app/[lang]/tools/page.tsx
├── app/console/(app)/tools/
├── app/console/api/tools/
├── components/ToolCard.tsx
├── components/ToolGrid.tsx
├── db/schema.ts
└── lib/tool-url.ts
migrations/0010_tools.sql
```

**Structure Decision**：沿用现有 App Router 与 `/console/api` 写接口，不新增包。

## Complexity Tracking

无宪法违规。
