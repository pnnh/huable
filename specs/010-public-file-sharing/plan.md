# Implementation Plan: 公开文件分享

**Branch**: `010-public-file-sharing` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

## Summary

把公开首页、频道页、文件详情和附件读取接到 009 的 `files` 模型。频道页改为虚拟目录树。开发与生产使用同一套审核过滤。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有 Drizzle、存储适配器、Markdown 渲染

**Storage**: 复用 009 的 files / file_attachments 与对象存储

**Testing**: Vitest + `pnpm build`；必要时浏览器核对其公开路径

**Constraints**: 不新增依赖；旧笔记 URL 直接 404

## Constitution Check

- 产物使用简体中文
- 不引入新依赖

## Project Structure

```text
src/app/[lang]/page.tsx
src/app/[lang]/channels/[id]/page.tsx
src/app/[lang]/files/[id]/page.tsx
src/app/api/files/[fileId]/route.ts
src/app/api/files/[fileId]/attachments/[filename]/route.ts
src/components/PublicFilesTree.tsx
```

## Complexity Tracking

无宪法违规。
