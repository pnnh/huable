# Implementation Plan: seicons 一次性导入

**Branch**: `main` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

运维人员可以用一次性脚本把 seicons 图标元数据导入 huable。脚本不属于平台日常功能。导入后频道描述留空，文件为已审核外链文件。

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
