# Implementation Plan: 私有空间批量删除

**Branch**: `main` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

私有空间提供与频道文件页相同的勾选和批量删除，单次最多删除当前分页内的 16 个文件。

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
