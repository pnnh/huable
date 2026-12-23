# Research: 恢复 Zero Trust 并统一控制台路由

## 1. 生产身份来源

**Decision**: 生产环境只信任请求头 `CF-Access-Jwt-Assertion`，并验证签名、`iss`、`aud`、`exp`。校验参数来自 `CF_ACCESS_TEAM_DOMAIN` 与 `CF_ACCESS_AUD`。任一缺失或校验失败即视为未认证。

**Rationale**: 用户要求应用“解析和验证 token”。旧实现只解码 payload，源站若被直接访问即可伪造请求头。

**Alternatives considered**:
- 只解码不验签：实现简单，但不满足安全目标，拒绝。
- 继续使用应用内 `session_id`：与“sessions 不参与登录”冲突，拒绝。

## 2. JWT 验签实现

**Decision**: 不新增 npm 依赖。从 `https://<team-domain>/cdn-cgi/access/certs` 拉取 JWKS，用 Web Crypto 验证 RS256，并在进程内缓存证书。

**Rationale**: 运行时已是 Workers / Node，Web Crypto 可用。宪法要求新增依赖需评估，现有栈足够完成验签。

**Alternatives considered**:
- 引入 `jose`：更省事，但非必要。
- 继续使用仅解码的 `parseJwtPayload`：不能验证签名。

## 3. 控制台路由搬迁

**Decision**: 将 `src/app/[lang]/console` 迁到 `src/app/console`，将 `src/app/api/console` 迁到 `src/app/console/api`。开发登录/退出迁到 `/console/signin` 与 `/console/signout`。旧路径不保留，由 Next.js 自然 404。

**Rationale**: 用户要求所有 `/console` 前缀 URL 可用一条 Zero Trust / WAF 规则保护。

**Alternatives considered**:
- rewrite/redirect 兼容旧 URL：用户明确要求旧 URL 404。
- 仅搬页面、接口仍留 `/api/console`：前缀规则无法覆盖写接口。

## 4. 写接口收口

**Decision**:
- 现有 `/api/console/*` 全部迁到 `/console/api/*`（含只读控制台接口，避免控制台前端跨前缀调用）。
- `POST /api/channel/avatar/[channelId]` 迁到 `/console/api/channel/avatar/[channelId]`；公开 GET 留在 `/api/channel/avatar/[channelId]`。
- `DELETE /api/files/[noteId]/[filename]` 迁到 `/console/api/files/[noteId]/[filename]`，并补上登录与所有者校验；公开 GET 留在 `/api/files/[noteId]/[filename]`。

**Rationale**: 用户要求所有写接口进入 `/console/api`。当前附件 DELETE 甚至没有鉴权。

**Alternatives considered**:
- 只搬 `/api/console`，其它写接口另配 WAF：与“前缀统一”目标不符。

## 5. 控制台语言

**Decision**: 新增服务端语言解析：合法 `lang` cookie → `Accept-Language` → 英语。顶部下拉框手动切换时由客户端写入 `lang` cookie（`Path=/`）。直接访问 URL 不写 cookie。公开页仍通过 `/{lang}/...` 切换，同时写 cookie。控制台切换只写 cookie 并刷新当前页。

**Rationale**: 用户确认 cookie 优先于请求头，且只有手动选择才写 cookie。

**Alternatives considered**:
- 访问公开语言 URL 时自动同步 cookie：用户明确禁止因直接进入 URL 而改 cookie。

## 6. sessions 登录历史

**Decision**: 保留 `sessions` 表，新增可空唯一列 `token_hash`。生产在 JWT 验签成功后，若该摘要尚无记录则插入一行，`expires_at` 取令牌 `exp`。开发在表单登录成功时插入一行，`token_hash` 使用本次登录生成的随机摘要。鉴权路径不读该表，也不再发放 `session_id` cookie。

**Rationale**: 用户选择“同一份 Access 令牌只记一次”，并要求开发登录也写历史。

**Alternatives considered**:
- 每次请求都插入：会把访问日志误当成登录历史。
- 每用户只保留一行：无法保留多次登录历史。

## 7. 开发环境默认用户回退

**Decision**: `isAuthenticated()` 在开发环境仍要求存在 `dev_user_email` 或旧 `user_id` cookie。`getCurrentUser()` 在生产无合法 JWT 时抛错或由调用方先拦截，禁止回退 `DEV_USER_*`。开发环境在已通过 `isAuthenticated()` 后，仍可按现有 cookie 解析用户。

**Rationale**: 当前生产无会话时会落到开发默认用户，属于越权风险。

## 8. 生产环境缺少 Access 配置

**Decision**: 先实现功能。未配置 `CF_ACCESS_TEAM_DOMAIN` / `CF_ACCESS_AUD` 时，生产控制台一律拒绝。维护者上线前再配置 Cloudflare 与环境变量。

**Rationale**: 用户明确“先实现功能，上线前再手动改配置”。失败关闭比临时放开更安全。
