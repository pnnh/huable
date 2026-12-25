# Implementation Plan: 频道文件批量操作与搜索

**Branch**: `main` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

频道文件页默认继续用目录树。增加文件勾选、批量发布/删除接口。有 `q` 时改为频道内文件搜索列表，按 `updatedAt` 倒序，每页 12 条。私有空间页不改。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有单文件发布/删除、目录树组件

**Storage**: 复用 files 与对象存储

**Testing**: Vitest 路由测试；浏览器核对该控制台页

**Constraints**: 不新增依赖；文件夹不可勾选

## Constitution Check

- 产物使用简体中文
- 不引入新依赖

## Project Structure

```text
src/app/console/(app)/channels/[channelId]/files/page.tsx
src/components/ChannelFilesManager.tsx
src/components/FilesTreeTable.tsx
src/app/console/api/files/batch-publish/route.ts
src/app/console/api/files/batch-delete/route.ts
src/lib/file-batch.ts
```

## Complexity Tracking

无宪法违规。
