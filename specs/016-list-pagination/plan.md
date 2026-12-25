# Implementation Plan: 列表分页与查询下推

**Branch**: `main` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

访客和控制台用户在文件数量增长后，仍能按目录浏览、搜索和翻页。公开页和控制台页的分页大小统一为 16。列表、搜索和计数不再一次性加载全部文件。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有 Drizzle、存储适配、审核与目录工具

**Storage**: D1/SQLite 元数据；本地或 R2 对象；URL 文件只存元数据

**Testing**: Vitest；浏览器核对关键页面

**Constraints**: 不新增依赖；分页 16；批量上限 16

## Constitution Check

- 产物使用简体中文
- 不引入新依赖

## Project Structure

按现有 `src/app`、`src/components`、`src/lib` 修改。

## Complexity Tracking

无宪法违规。
