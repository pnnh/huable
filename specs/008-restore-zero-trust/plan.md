# Implementation Plan: 恢复 Zero Trust 并统一控制台路由

**Branch**: `008-restore-zero-trust` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/008-restore-zero-trust/spec.md`

## Summary

移除 Calieo OIDC 登录，生产环境恢复 Cloudflare Zero Trust：读取并验签 `CF-Access-Jwt-Assertion`。控制台页面、开发登录/退出页和全部写接口统一到 `/console` 前缀，便于上线后用一条路径规则保护。控制台语言不再进入 URL，改为读取 `lang` cookie，再回退 `Accept-Language`。`sessions` 表改为登录历史，生产按令牌摘要去重，开发在表单登录时写入。本地开发继续使用邮箱/用户名模拟登录。

## Technical Context

**Language/Version**: TypeScript 5（strict），Next.js 16 App Router，React 19

**Primary Dependencies**: 无新增运行时依赖。JWT 验签使用 Web Crypto 与 Access JWKS；删除 `oauth4webapi`

**Storage**: SQLite（开发）/ D1（生产）。`sessions` 增加可空唯一列 `token_hash`，用于生产环境按令牌去重

**Testing**: Vitest 更新既有 route 测试路径与鉴权假设；补充 JWT 验签与登录历史单测；更新 Playwright e2e 的 `/console` 与 `/console/signin` 路径

**Target Platform**: Cloudflare Workers（OpenNext）与本地 `next dev`

**Project Type**: 单体 Next.js 全栈应用

**Performance Goals**: 无专门指标。JWKS 在进程内短时缓存，避免每次请求都拉取证书

**Constraints**: 生产鉴权 MUST 验签，MUST NOT 回退开发默认用户；旧 URL MUST 404；写接口 MUST 位于 `/console/api`；语言 cookie 仅在手动切换时写入；Cloudflare Access/WAF 控制台配置不在本功能范围

**Scale/Scope**: 认证层重写、控制台路由整体搬迁、约 14 个控制台 API、2 个原公开写接口、控制台页面与客户端 fetch 路径、sessions schema、测试与 README

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- 第 I 条（语言规范）：本计划及后续产物使用简体中文 — **PASS**
- 第 II 条（上下文优先）：已对照 README 与当前认证/路由源码；README 中的 Calieo 说明、`pnpm db:migrate`、项目结构已过时，以代码为准 — **PASS**
- 第 III/IV 条（精准修改 / 简洁优先）：改动限定于认证、控制台路由、写接口收口和语言 cookie，不重构无关业务 — **PASS**
- 第 VI 条（需求诚实性）：登录方式、旧 URL、语言 cookie、sessions 职责、写接口收口、历史去重均已由用户确认 — **PASS**
- 技术栈约束：不新增框架；JWT 验签复用 Web Crypto — **PASS**
- 公共 API 变更：`/api/console` 与部分写接口路径变化已获用户明确授权 — **PASS**

**Re-check (Post-Phase 1)**：设计未引入新的宪法冲突。路径与数据模型变更均在已确认范围内。

## Project Structure

### Documentation (this feature)

```text
specs/008-restore-zero-trust/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── auth.md
│   ├── console-routes.md
│   └── write-apis.md
└── tasks.md
```

### Source Code (repository root)

```text
src/app/console/                 # 由 src/app/[lang]/console 迁入
src/app/console/signin/
src/app/console/signout/
src/app/console/api/             # 由 src/app/api/console 迁入，并收入其它写接口
src/lib/auth.ts
src/lib/access-jwt.ts            # Access JWT 验签
src/lib/session.ts               # 仅写登录历史
src/lib/console-lang.ts          # 控制台语言解析
src/components/LanguageSelector.tsx
src/components/SiteHeader.tsx
```

**Structure Decision**: 沿用现有单体 Next.js 结构。`/console` 离开 `[lang]` 段落后，由 `src/app/console/layout.tsx` 提供 html/body 与鉴权。公开页继续留在 `src/app/[lang]`。

## Complexity Tracking

无宪法违规需要额外开销说明。
