# Implementation Plan: 外部 URL 文件与附件

**Branch**: `main` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

控制台用户可以通过 URL 添加文件和附件。生产环境只接受指定主域及其子域的 https 地址。带 URL 的笔记只提供下载。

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
