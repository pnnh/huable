# Implementation Plan: 控制台文件预览

**Branch**: `main` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

编辑页增加预览链接。新增所有者可访问的预览页，以及控制台读取主文件和附件字节的接口。渲染规则复用公开文件页。

## Technical Context

**Language/Version**: TypeScript / Next.js 16 App Router

**Primary Dependencies**: 现有 Markdown 渲染、存储读取、文件类型判断

**Storage**: 复用主文件与附件对象存储

**Testing**: Vitest 路由测试；浏览器核对预览页

**Constraints**: 不新增依赖；公开下载接口权限不变

## Constitution Check

- 产物使用简体中文
- 不引入新依赖

## Project Structure

```text
src/app/console/(app)/files/[fileId]/page.tsx
src/app/console/(app)/files/[fileId]/preview/page.tsx
src/app/console/(app)/files/[fileId]/preview/attachments/[filename]/page.tsx
src/app/console/api/files/[fileId]/content/route.ts
src/app/console/api/files/[fileId]/attachments/[filename]/route.ts
src/components/FilePreviewBody.tsx
src/components/FileAttachmentPanel.tsx
```

## Complexity Tracking

无宪法违规。
