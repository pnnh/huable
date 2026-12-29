# Implementation Plan: 目录索引与浏览下推

**Branch**: `main` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

## Summary

用 `directory_entries` 保存每个空间的直接子目录和直接子文件。首页、目录分页和树展开只读当前页条目。文件写入后同步维护目录条目。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有 Drizzle、目录工具、审核规则

**Storage**: D1/SQLite；新增 `directory_entries`

**Testing**: Vitest

**Constraints**: 不新增依赖；分页 16；树展开 64；不改产品排序规则

## Constitution Check

- 产物使用简体中文
- 不引入新依赖
- 数据模型变更已由用户确认的方案授权

## Project Structure

- `migrations/0014_directory_entries.sql`
- `src/db/schema.ts`
- `src/lib/directory-index.ts`
- `src/lib/directory-query.ts`
- 文件写路径与导入脚本

## Complexity Tracking

无宪法违规。
