# Data Model: 恢复 Zero Trust 并统一控制台路由

## users

保持现有结构。身份匹配键仍是唯一 `email`。

| 字段 | 说明 |
| --- | --- |
| `id` | 内部不透明 ID |
| `email` | Zero Trust 或开发登录提供的稳定身份 |
| `name` | 显示名 |
| `sysrole` | `admin` / `normal`，规则不变 |

生产环境从已验证 JWT 读取 `email`、`name`；缺少邮箱则拒绝。已存在邮箱回到原用户。

## sessions（登录历史）

该表不再表示“当前有效登录态”。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | text PK | 历史记录 ID |
| `user_id` | text FK → users.id | 登录用户 |
| `created_at` | integer | 记录时间 |
| `expires_at` | integer | 生产环境取 JWT `exp`；开发环境取登录后 30 天，仅作历史属性 |
| `token_hash` | text unique，可空 | 生产环境为 Access JWT 的 SHA-256 摘要；开发环境为本次表单登录生成的随机摘要 |

### 写入规则

- 生产：验签成功且 `token_hash` 尚不存在时插入一行。同一令牌的后续请求不重复插入。
- 开发：每次 `/console/signin` 表单登录成功插入一行。
- 鉴权：任何请求都不得因为存在或缺少 `sessions` 行而放行或拒绝。

### 迁移

新增 `0008_session_login_history.sql`：为 `sessions` 增加 `token_hash`，并创建唯一索引。已有 Calieo 会话行可保留，`token_hash` 为空。

## 语言偏好（非数据库实体）

| 项 | 说明 |
| --- | --- |
| cookie 名 | `lang` |
| 合法值 | `en` / `zh` |
| 写入时机 | 仅顶部导航下拉框手动选择 |
| 读取顺序 | cookie → `Accept-Language` → `en` |
