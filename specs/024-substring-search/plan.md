# Implementation Plan: 子串搜索索引

**Branch**: `main` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

## Summary

为文件路径和正文建立可子串匹配的搜索索引。搜索结果仍按更新时间倒序分页。短于 3 个字符的搜索词继续使用现有子串匹配。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有 Drizzle、搜索分页

**Storage**: D1/SQLite FTS5 trigram

**Testing**: Vitest

**Constraints**: 不新增依赖；保持子串语义；分页 16

## Constitution Check

- 产物使用简体中文
- 不引入新依赖
- 数据模型变更已由用户确认的方案授权

## Project Structure

- `migrations/0015_files_fts.sql`
- `src/lib/search-index.ts`
- `src/lib/directory-query.ts`

## Complexity Tracking

无宪法违规。
