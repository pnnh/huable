# Implementation Plan: 计数与空目录维护

**Branch**: `main` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

## Summary

频道保存文件计数，列表直接读取。空目录删除改为存在性检查。生产环境不再逐条打印查询。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有 Drizzle、目录工具

**Storage**: `channels.file_count`、`channels.public_file_count`

**Testing**: Vitest

**Constraints**: 不新增依赖；不改变空目录删除规则

## Constitution Check

- 产物使用简体中文
- 不引入新依赖
- 数据模型变更已由用户确认的方案授权

## Project Structure

- `migrations/0016_channel_file_counts.sql`
- `src/lib/directory-query.ts`
- `src/lib/file-store.ts`
- `src/db/index.ts`

## Complexity Tracking

无宪法违规。
