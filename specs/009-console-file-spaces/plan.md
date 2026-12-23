# Implementation Plan: 控制台文件空间与主文件模型

**Branch**: `009-console-file-spaces` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/009-console-file-spaces/spec.md`

## Summary

用 `files` / `file_attachments` 替换 `notes` / `note_attachments` / 目录行。控制台改为先选私有空间或频道，再按 Key 前缀展示虚拟目录树。主文件与附件进入对象存储。本阶段只改控制台与数据层，公开页留给 010。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: Drizzle ORM、现有存储适配器、现有审批流

**Storage**: SQLite（开发）/ D1（生产）；文件内容本地目录或 R2

**Testing**: Vitest 路由与单元测试；`pnpm test`、`pnpm build`

**Target Platform**: Cloudflare Workers + 本地 Node 开发

**Project Type**: Web 应用

**Performance Goals**: 15MB 主文件与 10MB 附件可上传；避免无必要的整树加载

**Constraints**: 不新增 npm 依赖；不兼容旧笔记数据；写接口继续位于 `/console/api`

**Scale/Scope**: 控制台文件管理、schema、存储、审批对象切换

## Constitution Check

- 产物使用简体中文
- 不引入新依赖
- 旧公开 URL 本阶段可暂时失效，010 再接到新模型
- 数据删除已获用户确认

## Project Structure

### Documentation (this feature)

```text
specs/009-console-file-spaces/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
└── tasks.md
```

### Source Code (repository root)

```text
src/db/schema.ts
src/lib/file-path.ts
src/lib/file-tree.ts
src/lib/file-limits.ts
src/lib/storage.ts
src/app/console/(app)/page.tsx
src/app/console/(app)/spaces/private/page.tsx
src/app/console/(app)/channels/[channelId]/files/page.tsx
src/app/console/(app)/files/[fileId]/page.tsx
src/app/console/api/files/
migrations/0009_files.sql
```

**Structure Decision**: 沿用现有 Next.js 目录。删除 `notes` 相关页面和 API，换成 files 路由。

## Complexity Tracking

无宪法违规。
