# Contract: 控制台身份

## 生产环境

- 身份令牌来源：请求头 `CF-Access-Jwt-Assertion`
- 必须验证：签名、签发方、受众、有效期
- 配置：`CF_ACCESS_TEAM_DOMAIN`、`CF_ACCESS_AUD`
- 成功：按 JWT `email` 匹配或创建用户
- 失败：页面拒绝访问；`/console/api/*` 返回 `401`
- 禁止：读取 `session_id`、回退开发默认用户、使用 Calieo

## 开发环境

- 登录页：`GET /console/signin`
- 登录成功：设置 `dev_user_email`、`dev_user_name`，写入一条登录历史，跳转 `/console`
- 退出页：`GET /console/signout`，清除开发 cookie 后回到 `/`
- 未登录访问 `/console`：跳转 `/console/signin`

## 生产环境登录/退出页

- 已认证访问 `/console/signin` 或 `/console/signout`：重定向 `/console`
- 未认证且请求到达应用：`404`

## 删除的入口

- `/api/auth/calieo/login`
- `/api/auth/calieo/callback`
- `/{lang}/signin`
- `/{lang}/signout`
