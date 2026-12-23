# Quickstart: 恢复 Zero Trust 并统一控制台路由

## 前置条件

```bash
pnpm install
cp .env.local.example .env.local
pnpm migrate
pnpm dev
```

开发服务默认 `http://localhost:7500`。

## 场景 1：开发环境登录

1. 打开 `http://localhost:7500/console`
2. 应跳转到 `/console/signin`
3. 输入邮箱和可选用户名并提交
4. 应进入 `/console`
5. 打开 `/console/signout` 并确认后，再次访问 `/console` 应回到登录页

预期：登录成功后 `sessions` 新增一条该用户历史。

## 场景 2：旧地址 404

访问以下地址，均应 404：

- `/en/console`
- `/zh/signin`
- `/en/signout`
- `/api/console/notes/batch`

## 场景 3：控制台语言

1. 在公开页 `/en/` 用下拉框选择“简体中文”，确认跳到 `/zh/` 且出现 `lang=zh` cookie
2. 打开 `/console`，界面应为简体中文
3. 直接访问 `/en/`，`lang` cookie 仍为 `zh`
4. 在 `/console` 下拉框改回 English，地址仍为 `/console`，界面变为英语

## 场景 4：写接口前缀

登录后，在浏览器网络面板确认保存资料、上传附件、发布笔记、上传频道头像、删除附件的请求都发往 `/console/api/...`。

匿名请求 `GET /api/files/...` 与 `GET /api/channel/avatar/...` 仍可读取公开资源。

## 场景 5：自动化

```bash
pnpm test
pnpm build
```

开发环境 e2e：

```bash
pnpm exec playwright test
```

## 场景 6：生产模式（配置完成前）

未配置 `CF_ACCESS_TEAM_DOMAIN` / `CF_ACCESS_AUD`，或请求没有合法 `CF-Access-Jwt-Assertion` 时，`/console` 与 `/console/api` 应被拒绝。Cloudflare Access / WAF 规则由维护者上线前另行配置。
