# Quickstart: 数据库工具目录

## 准备

```bash
pnpm migrate
pnpm dev
```

开发环境登录后，将当前用户设为 admin（开发库中首个用户通常已是 admin）。

## 场景 1：空表公开列表

1. 打开 `/zh/tools`。
2. 期望：不出现 BaseX 等旧工具；显示空状态。
3. 打开 `/zh/tools/basex`，期望 404。

## 场景 2：管理员创建并公开可见

1. 打开 `/console/tools/new`，填写标题、介绍、`https://example.com` 并保存。
2. 打开 `/console/tools`，看到新记录的 ID、标题、介绍、URL。
3. 打开 `/zh/tools` 与 `/en/tools`，两边标题和介绍相同。
4. 点击「开始使用」，新标签打开该 URL。点击标题不跳转详情页。

## 场景 3：编辑与删除

1. 编辑该工具标题并保存，公开列表显示新标题。
2. 删除并确认，控制台与公开列表都不再出现。

## 场景 4：校验与权限

1. 提交空标题或 `ftp://example.com`，表单报错，表不新增。
2. 以普通用户打开 `/console/tools`，被送回 `/console`。

## 自动化

```bash
pnpm test
pnpm build
```
