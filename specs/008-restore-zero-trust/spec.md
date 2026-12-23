# Feature Specification: 恢复 Zero Trust 并统一控制台路由

**Feature Branch**: `008-restore-zero-trust`

**Created**: 2026-12-23

**Status**: Implemented

**Input**: User description: "移除 Calieo 登录，生产环境改回 Cloudflare Zero Trust。控制台路由统一为 /console 前缀，接口改为 /console/api，写接口全部收入该前缀。开发环境保留邮箱和用户名登录。sessions 仅记录登录历史。"

## Clarifications

### Session 2026-12-23

- Q: 生产环境控制台是否还需要应用内登录/退出？ → A: 不需要。生产身份完全由 Cloudflare Zero Trust 提供，应用只解析并验证令牌。
- Q: `sessions` 表是否继续承担登录职责？ → A: 不承担。该表只记录登录历史，不参与鉴权主流程。
- Q: 旧控制台 URL 如何处理？ → A: 直接返回 404，不做重定向。
- Q: 直接通过 URL 进入页面时是否更新语言 cookie？ → A: 不更新。只有用户在顶部导航下拉框中手动选择语言时才写入 cookie。
- Q: 控制台语言读取顺序？ → A: 语言 cookie 优先于 `Accept-Language`。
- Q: 生产环境访问 `/console/signin` 与 `/console/signout`？ → A: 未通过认证的用户理论上到不了这些地址。已通过认证的用户重定向到 `/console`；若请求仍到达应用且未通过认证，返回 404。
- Q: 写接口如何收口？ → A: 所有会改数据的接口统一放到 `/console/api` 前缀下。
- Q: Cloudflare Access / WAF 规则何时配置？ → A: 本功能先完成应用实现，上线前由维护者手动配置。
- Q: 生产环境何时写入一条登录历史？ → A: 同一份 Access 令牌只记录一次；令牌刷新后再记一条。
- Q: 开发环境表单登录是否写入 `sessions`？ → A: 写入。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 生产环境通过 Zero Trust 进入控制台 (Priority: P1)

已获授权的站点维护者访问控制台时，由 Cloudflare Zero Trust 完成登录。应用根据边缘传入的身份令牌识别用户，不再提供 Calieo 或其它应用内第三方登录。未通过 Zero Trust 的访问无法进入控制台，也不能调用会改数据的接口。

**Why this priority**: 这是本次变更的核心安全目标。去掉 Calieo 后，生产控制台必须重新回到 Zero Trust 身份模型。

**Independent Test**: 在生产模式请求中携带合法 Zero Trust 身份令牌访问 `/console`，应进入控制台；不携带或携带无效令牌时不得进入，也不得落到开发用默认用户。

**Acceptance Scenarios**:

1. **Given** 生产环境请求携带合法且可验证的 Zero Trust 身份令牌，**When** 访问 `/console`，**Then** 系统按令牌中的邮箱识别或创建对应用户，并展示该用户的控制台。
2. **Given** 生产环境请求没有身份令牌，或令牌签名/受众/签发方/有效期校验失败，**When** 访问 `/console` 或任意 `/console/api` 写接口，**Then** 请求被拒绝，且不会创建或冒用开发默认用户。
3. **Given** 站点仍保留 Calieo 登录入口或 Calieo 回调地址，**When** 本功能完成后再次检查，**Then** 这些入口和回调均不可用。

---

### User Story 2 - 开发环境继续用邮箱和用户名登录 (Priority: P1)

开发人员在本地打开控制台时，可以继续使用邮箱和可选用户名模拟登录，便于调试不同身份。该表单只在开发环境可用。

**Why this priority**: 本地开发没有 Zero Trust，必须保留现有模拟登录，否则控制台无法调试。

**Independent Test**: 在开发环境访问 `/console`，未登录时进入 `/console/signin`；提交邮箱和用户名后进入控制台，并能退出。

**Acceptance Scenarios**:

1. **Given** 开发环境且尚未模拟登录，**When** 访问 `/console`，**Then** 跳转到 `/console/signin`，页面提供邮箱和可选用户名表单。
2. **Given** 开发人员提交合法邮箱，**When** 登录成功，**Then** 进入 `/console`，并以该邮箱对应用户身份操作。
3. **Given** 开发人员已登录，**When** 打开 `/console/signout` 并确认退出，**Then** 开发身份被清除，再次访问控制台会回到登录页。
4. **Given** 生产环境，**When** 访问 `/console/signin` 或 `/console/signout`，**Then** 不展示开发登录/退出表单；已认证用户被带到 `/console`，未认证请求得到 404。

---

### User Story 3 - 控制台与写接口统一使用 /console 前缀 (Priority: P1)

控制台页面、开发登录页和所有会改数据的接口都位于 `/console` 前缀下，便于上线后用一条前缀规则同时保护这些地址。公开阅读页面和公开只读资源保持原有匿名访问方式。

**Why this priority**: 用户要求用 URL 前缀统一保护控制台，旧的 `/{lang}/console` 与分散写接口无法满足这一规则。

**Independent Test**: 打开控制台各主要页面，确认地址为 `/console/...`；提交会改数据的操作，确认请求发往 `/console/api/...`；访问旧地址得到 404。

**Acceptance Scenarios**:

1. **Given** 已登录用户，**When** 打开控制台首页、频道、笔记、资料、用户管理和审核页，**Then** 地址均以 `/console` 开头，且不包含语言段。
2. **Given** 已登录用户执行保存、上传、发布、删除、审核等写操作，**When** 请求发出，**Then** 目标地址均以 `/console/api` 开头。
3. **Given** 访客访问旧地址如 `/en/console`、`/zh/signin`、`/api/console/notes/batch`，**When** 请求到达应用，**Then** 返回 404。
4. **Given** 匿名访客打开已发布笔记或公开频道头像，**When** 读取对应公开资源，**Then** 仍可通过原公开只读地址访问。

---

### User Story 4 - 控制台按 cookie 或浏览器语言显示中英文 (Priority: P2)

控制台继续支持中英文，但语言不再写在 URL 里。系统优先使用用户上次在顶部导航中选择的语言；如果没有该记录，则根据浏览器语言选择；仍无法匹配时使用英语。直接通过地址栏进入页面不会改写已保存的语言选择。

**Why this priority**: 控制台没有 SEO 需求，去掉语言段后仍需保持可读的中英文界面。

**Independent Test**: 在控制台用顶部下拉框切换语言，刷新后仍显示所选语言；直接访问公开页或控制台地址时，不因本次访问覆盖已有语言 cookie。

**Acceptance Scenarios**:

1. **Given** 用户在顶部导航选择简体中文，**When** 随后打开 `/console`，**Then** 控制台以简体中文显示，且地址保持 `/console`。
2. **Given** 用户尚未选择过语言，且浏览器首选语言为简体中文，**When** 打开 `/console`，**Then** 控制台以简体中文显示。
3. **Given** 用户已保存英语偏好，**When** 直接访问 `/zh/` 或 `/console`，**Then** 系统不因这次直接访问改写语言 cookie。
4. **Given** 用户在公开页通过下拉框切换语言，**When** 切换完成，**Then** 公开页跳转到对应语言地址，同时保存该语言选择供控制台使用。

---

### User Story 5 - 登录历史可追溯但不参与鉴权 (Priority: P3)

系统在用户成功进入控制台身份后记录登录历史。生产环境对同一份 Zero Trust 令牌只记一次；开发环境每次表单登录记一次。这些记录不用于判断当前请求是否已登录。

**Why this priority**: 用户要求保留登录历史，同时明确它不能成为第二套登录凭证。

**Independent Test**: 生产模式下用同一令牌连续访问控制台多次，历史只新增一条；更换新令牌后再新增一条。开发环境提交登录表单后新增一条。删除或忽略这些历史记录后，只要身份令牌或开发登录 cookie 仍有效，控制台仍可访问。

**Acceptance Scenarios**:

1. **Given** 生产环境同一份合法令牌被连续用于多次控制台请求，**When** 查看登录历史，**Then** 只新增一条对应该令牌的记录。
2. **Given** 生产环境随后出现一份新的合法令牌，**When** 用户再次进入控制台，**Then** 再新增一条登录历史。
3. **Given** 开发环境用户提交登录表单，**When** 登录成功，**Then** 新增一条该用户的登录历史。
4. **Given** 登录历史缺失、过期或被清空，**When** 当前请求仍持有合法生产令牌或有效开发登录身份，**Then** 用户仍可访问控制台。

---

### Edge Cases

- 生产环境未配置 Zero Trust 校验参数时，控制台与写接口一律拒绝，避免在配置完成前误开放。
- Zero Trust 令牌缺少邮箱时，拒绝进入控制台。
- 已有用户再次通过相同邮箱进入时，继续使用原账号，不新建重复用户。
- 开发环境未登录访问 `/console/api` 写接口时返回未授权，不自动套用默认开发用户。
- 公开附件读取仍按现有公开/所有者可见规则处理；删除附件必须走受保护的写接口。
- 频道头像的公开读取保持匿名；上传头像必须走受保护的写接口。
- 语言 cookie 值非法时，忽略该 cookie，回退到浏览器语言或默认英语。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 生产环境 MUST 仅通过 Cloudflare Zero Trust 提供的身份令牌识别控制台用户，并 MUST 验证该令牌的签名、签发方、受众和有效期。
- **FR-002**: 系统 MUST 移除 Calieo 登录入口、回调流程及相关配置，生产环境 MUST NOT 再提供应用内第三方登录。
- **FR-003**: 开发环境 MUST 保留邮箱和可选用户名的模拟登录与退出；该能力 MUST NOT 在生产环境提供。
- **FR-004**: 生产环境在身份令牌缺失或校验失败时 MUST 拒绝控制台访问和写操作，MUST NOT 回退到开发默认用户。
- **FR-005**: 控制台页面 MUST 使用 `/console` 前缀，且 MUST NOT 再把语言标识放入控制台 URL。
- **FR-006**: 开发环境登录页与退出页 MUST 分别位于 `/console/signin` 与 `/console/signout`。
- **FR-007**: 所有会修改数据的接口 MUST 位于 `/console/api` 前缀下，并 MUST 要求当前请求已通过控制台身份校验。
- **FR-008**: 原 `/{lang}/console`、`/{lang}/signin`、`/{lang}/signout` 与 `/api/console` 地址 MUST 返回 404，MUST NOT 重定向到新地址。
- **FR-009**: 公开只读资源 MUST 继续允许匿名访问，包括已发布笔记附件和公开频道头像。
- **FR-010**: 控制台界面语言 MUST 按“已保存的语言选择 → 浏览器语言 → 英语”的顺序确定。
- **FR-011**: 系统 MUST 仅在用户通过顶部导航下拉框手动选择语言时写入语言 cookie；直接通过 URL 进入页面 MUST NOT 改写该 cookie。
- **FR-012**: 公开页语言切换 MUST 继续通过语言前缀 URL 完成，并在手动切换时同步写入语言 cookie。
- **FR-013**: `sessions` MUST 只用于记录登录历史，MUST NOT 作为判断请求是否已登录的依据。
- **FR-014**: 生产环境对同一份已验证身份令牌 MUST 只写入一条登录历史；令牌更新后 MUST 再写入一条。
- **FR-015**: 开发环境每次成功的表单登录 MUST 写入一条登录历史。
- **FR-016**: 生产环境的 `/console/signin` 与 `/console/signout` 对已认证用户 MUST 重定向到 `/console`；对未认证且已到达应用的请求 MUST 返回 404。

### Key Entities

- **用户**: 以邮箱作为稳定身份。Zero Trust 或开发登录提供的邮箱用于匹配或创建账号。
- **登录历史**: 记录某用户在某次成功登录后的历史条目，包含发生时间和可选的到期时间。它不授予访问权限。
- **语言偏好**: 用户通过顶部导航手动选择后保存的界面语言，供控制台在无语言 URL 时使用。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 生产环境 100% 的控制台页面和写操作在缺少合法身份令牌时被拒绝。
- **SC-002**: 开发人员可在 1 分钟内用邮箱完成模拟登录并打开控制台。
- **SC-003**: 控制台主要页面与写操作地址 100% 以 `/console` 为前缀；抽查的旧控制台地址全部返回 404。
- **SC-004**: 用户手动切换语言后，再次打开控制台时界面语言与该选择一致。
- **SC-005**: 同一生产身份令牌的重复访问不会产生重复登录历史；开发环境每次表单登录都会留下一条历史。
- **SC-006**: 匿名访客仍能打开已发布内容和公开频道头像，完成率与变更前一致。

## Assumptions

- 语言 cookie 名称使用 `lang`，作用范围为整个站点。
- 生产环境 Zero Trust 校验所需的团队域名和应用受众通过环境变量提供；本功能不包含 Cloudflare 控制台中的 Access / WAF 规则配置。
- 现有按邮箱匹配用户、首个用户提升为管理员、控制台内角色与审核权限等业务规则保持不变。
- 已有 Calieo 用户只要 Zero Trust 提供相同邮箱，就会回到原账号。
- 公开站点页面继续使用 `/{lang}/...` 语言前缀。
- 本功能不提供登录历史的查询界面。
