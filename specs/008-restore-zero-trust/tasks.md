# Tasks: 恢复 Zero Trust 并统一控制台路由

**Input**: Design documents from `/specs/008-restore-zero-trust/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: 规格未要求 TDD，但现有 Vitest / Playwright 必须随路径和鉴权变更同步更新，并补充 JWT 与登录历史测试。

**Organization**: 任务按用户故事分组，便于独立验证。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行（不同文件、无未完成依赖）
- **[Story]**: 所属用户故事（US1–US5）

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 准备分支内的配置与依赖清理入口

- [X] T001 在 `.env.local.example` 与 `wrangler.jsonc` 中移除 Calieo 变量，并加入 `CF_ACCESS_TEAM_DOMAIN`、`CF_ACCESS_AUD` 占位
- [X] T002 从 `package.json` 移除 `oauth4webapi` 并更新锁文件

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 认证、历史表、路由搬迁必须先完成，后续故事才能展开

**⚠️ CRITICAL**: 本阶段完成前不得开始用户故事实现

- [X] T003 在 `src/db/schema.ts` 为 `sessions` 增加可空唯一列 `tokenHash`，并新增 `migrations/0008_session_login_history.sql` 与 journal/snapshot
- [X] T004 将 `src/lib/session.ts` 改为只写入登录历史：`recordLoginHistory(userId, tokenHash, expiresAt)`，删除会话 cookie 读写
- [X] T005 新增 `src/lib/access-jwt.ts`：拉取并缓存 Access JWKS，验证 `CF-Access-Jwt-Assertion` 的签名、`iss`、`aud`、`exp`
- [X] T006 重写 `src/lib/auth.ts`：生产验签 JWT 并按邮箱建用户；开发保留 cookie 登录；禁止生产回退 `DEV_USER_*`；鉴权不读 `sessions`
- [X] T007 新增 `src/lib/console-lang.ts`，按 `lang` cookie → `Accept-Language` → `en` 解析控制台语言
- [X] T008 将 `src/app/[lang]/console` 迁到 `src/app/console`，将 `src/app/[lang]/signin` 与 `signout` 迁到 `src/app/console/signin` 与 `src/app/console/signout`
- [X] T009 将 `src/app/api/console` 迁到 `src/app/console/api`，并修正 `_auth.ts` 相对导入
- [X] T010 删除 Calieo 相关文件：`src/lib/calieo.ts`、`src/app/api/auth/calieo/login/route.ts`、`src/app/api/auth/calieo/callback/route.ts`

**Checkpoint**: 基础认证与新路由骨架就绪

---

## Phase 3: User Story 1 - 生产环境通过 Zero Trust 进入控制台 (Priority: P1) 🎯 MVP

**Goal**: 生产控制台只接受已验证的 Zero Trust 令牌，Calieo 入口全部消失

**Independent Test**: 生产模式下无合法 JWT 时 `/console` 与 `/console/api` 被拒绝；Calieo 路由 404

- [X] T011 [US1] 更新 `src/app/console/layout.tsx`：输出 html/body；开发未登录跳转 `/console/signin`；生产未认证拒绝访问
- [X] T012 [US1] 更新 `src/app/console/api/_auth.ts`，继续以 `isAuthenticated()` 作为 `/console/api` 守卫
- [X] T013 [P] [US1] 新增 `src/lib/access-jwt.test.ts`，覆盖合法令牌、过期、错误受众、缺配置
- [X] T014 [P] [US1] 从 `src/locales/en.json` 与 `src/locales/zh.json` 删除 Calieo 文案键

**Checkpoint**: 生产身份模型可独立验证

---

## Phase 4: User Story 2 - 开发环境继续用邮箱和用户名登录 (Priority: P1)

**Goal**: 本地仍可用表单模拟登录和退出

**Independent Test**: 开发环境未登录访问 `/console` 进入 `/console/signin`，登录后可退出

- [X] T015 [US2] 改写 `src/app/console/signin/page.tsx`：仅开发环境展示邮箱/用户名表单，去掉 Calieo；登录成功写历史并跳转 `/console`
- [X] T016 [US2] 改写 `src/app/console/signout/page.tsx`：仅开发环境可退出；生产环境已认证重定向 `/console`，未认证 404
- [X] T017 [US2] 更新 `src/app/console/page.tsx`：开发环境保留退出链接到 `/console/signout`，生产环境去掉应用内退出
- [X] T018 [P] [US2] 更新 `e2e/utils/auth.ts` 与 `e2e/console-home.spec.ts` 到 `/console` 与 `/console/signin`

**Checkpoint**: 开发登录闭环可用

---

## Phase 5: User Story 3 - 控制台与写接口统一使用 /console 前缀 (Priority: P1)

**Goal**: 页面、控制台 API 和全部写接口都以 `/console` 为前缀，旧地址 404

**Independent Test**: 主要控制台页面地址为 `/console/...`；写请求发往 `/console/api/...`；旧地址 404

- [X] T019 [US3] 更新 `src/app/console/**/page.tsx` 与相关 redirect/link，去掉语言段，改为 `/console/...`，语言改由 `getConsoleLang()` 提供
- [X] T020 [P] [US3] 更新控制台客户端组件中的 `/api/console` fetch 与 `/console` 链接：`src/components/NotesTreeTable.tsx`、`UserProfileClient.tsx`、`RemoveFromChannelButton.tsx`、`NotesBatchToolbar.tsx`、`NoteUploadQueue.tsx`、`NotePublishDialog.tsx`、`NoteDeleteSection.tsx`、`CreateDirectoryDialog.tsx`、`ChannelPublishButton.tsx`、`ChannelDeleteSection.tsx`、`AttachmentPanel.tsx`、`ApprovalActions.tsx`
- [X] T021 [US3] 将频道头像 POST 迁到 `src/app/console/api/channel/avatar/[channelId]/route.ts`，`src/app/api/channel/avatar/[channelId]/route.ts` 仅保留公开 GET，并更新 `src/components/ChannelAvatarUpload.tsx`
- [X] T022 [US3] 将附件 DELETE 迁到 `src/app/console/api/files/[noteId]/[filename]/route.ts`，补上登录与所有者/管理员校验；`src/app/api/files/[noteId]/[filename]/route.ts` 仅保留 GET；更新 `src/components/AttachmentPanel.tsx`
- [X] T023 [US3] 更新 `src/components/SiteHeader.tsx` 控制台入口为 `/console`
- [X] T024 [P] [US3] 更新 `src/app/console/api/**/*.test.ts` 与 `src/app/api/files/[noteId]/[filename]/route.test.ts` 的请求路径，并为附件 DELETE 增加鉴权测试

**Checkpoint**: `/console` 前缀可独立验证，旧 URL 404

---

## Phase 6: User Story 4 - 控制台按 cookie 或浏览器语言显示中英文 (Priority: P2)

**Goal**: 控制台无语言 URL，手动切换才写 cookie

**Independent Test**: 下拉框切换后控制台语言变化且地址不变；直接访问 URL 不改 cookie

- [X] T025 [US4] 更新 `src/components/LanguageSelector.tsx` 与 `src/components/SiteHeader.tsx`：手动切换时写入 `lang` cookie；公开页继续改 URL；控制台只刷新当前页
- [X] T026 [P] [US4] 为 `src/lib/console-lang.ts` 补充单测，覆盖 cookie 优先、非法 cookie 回退、默认英语

**Checkpoint**: 控制台中英文可独立切换

---

## Phase 7: User Story 5 - 登录历史可追溯但不参与鉴权 (Priority: P3)

**Goal**: 生产按令牌摘要去重写历史，开发表单登录写历史，鉴权不读该表

**Independent Test**: 同一 JWT 多次请求只新增一条历史；开发登录新增一条；清空历史不影响已认证访问

- [X] T027 [US5] 在生产 `getCurrentUser()` / 开发登录成功路径调用 `recordLoginHistory`，确保重复令牌不重复插入
- [X] T028 [P] [US5] 新增 `src/lib/session.test.ts`，覆盖生产去重与开发登录写入

**Checkpoint**: 登录历史与鉴权解耦

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 文档、回归与 quickstart 验证

- [X] T029 更新 `README.md`：认证说明、环境变量、项目结构、控制台路径、迁移命令改为 `pnpm migrate`
- [X] T030 运行 `pnpm migrate`、`pnpm test`、`pnpm build`，并按 `quickstart.md` 做开发环境手工核对
- [X] T031 将 `specs/008-restore-zero-trust/spec.md` 状态更新为 Implemented

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖
- **Foundational (Phase 2)**: 依赖 Setup，阻塞全部用户故事
- **User Stories (Phase 3+)**: 均依赖 Foundational
  - US1 与 US2 都依赖新认证层
  - US3 依赖路由搬迁
  - US4 依赖控制台页面已迁出语言段
  - US5 依赖 session 历史写入能力
- **Polish**: 依赖全部目标故事完成

### User Story Dependencies

- **US1 (P1)**: Foundational 完成后即可开始
- **US2 (P1)**: 依赖 US1 的 layout 与 auth
- **US3 (P1)**: 依赖路由搬迁，可与 US2 部分并行
- **US4 (P2)**: 依赖 US3 的无语言控制台 URL
- **US5 (P3)**: 依赖 US1/US2 的登录成功路径

### Parallel Opportunities

- T013 与 T014 可并行
- T020 与 T024 可在对应实现后并行改测试
- T026 与 T028 可并行

---

## Parallel Example: User Story 3

```bash
Task: "更新控制台客户端组件中的 /api/console fetch 与 /console 链接"
Task: "更新 route 测试中的请求路径"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. 完成 Setup + Foundational
2. 完成 US1，确认生产无 JWT 无法进入控制台
3. 再补开发登录、路由前缀、语言和历史

### Incremental Delivery

1. Setup + Foundational → 认证与新目录就绪
2. US1 → 生产 Zero Trust 身份
3. US2 → 开发登录
4. US3 → `/console` 前缀收口
5. US4 → 控制台语言
6. US5 → 登录历史
7. Polish → 测试与 README

---

## Notes

- 旧控制台 URL 不做 redirect
- Cloudflare Access / WAF 规则不在本任务列表内，由维护者上线前配置
- 每完成一项将对应任务标记为 `[X]`
