# Contract: 控制台工具接口

所有接口先走控制台登录校验；再要求当前用户 `sysrole=admin`，否则 `403`。

## `GET /console/api/tools`

返回 `{ tools: [{ id, title, intro, url }] }`。

## `POST /console/api/tools`

请求 JSON：`{ title, intro, url }`。

- 成功：`201 { id, title, intro, url }`
- 校验失败：`400 { error: "invalid_tool" }`

## `GET /console/api/tools/[toolId]`

- 存在：`200 { id, title, intro, url }`
- 不存在：`404`

## `PATCH /console/api/tools/[toolId]`

请求 JSON：`{ title, intro, url }`。成功 `200` 返回更新后记录。校验失败 `400`。不存在 `404`。

## `DELETE /console/api/tools/[toolId]`

成功 `204`。不存在 `404`。

## 页面契约

- `/console/tools`：admin 列表，链到 `/console/tools/new` 与 `/console/tools/[toolId]`
- `/console/tools/new`：创建表单
- `/console/tools/[toolId]`：编辑表单 + 删除
- 非 admin 访问上述页面：重定向 `/console`
- `/[lang]/tools`：公开列表
- `/[lang]/tools/[toolId]`：404
