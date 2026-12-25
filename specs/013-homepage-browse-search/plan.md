# Implementation Plan: 首页浏览与搜索

**Branch**: `main` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

首页无 `q` 时读取已审核频道与文件，按频道 `updatedAt` 降序拼接各频道根目录条目并分页。有 `q` 时沿用现有 Key/`body` 搜索，结果改为文件名 + 频道 + 目录前缀。依赖 012 的频道更新时间。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有 `listDirectoryEntries`、`parentPath`、`basename`

**Storage**: 继续读 `channels` / `files`，不新增缓存表

**Testing**: Vitest 覆盖根目录拼接排序；浏览器核对 `/zh`

**Constraints**: 不新增依赖；不改频道页目录模型

## Constitution Check

- 产物使用简体中文
- 不引入新依赖

## Project Structure

```text
src/lib/home-feed.ts
src/lib/home-feed.test.ts
src/app/[lang]/page.tsx
```

## Complexity Tracking

无宪法违规。
