# Contract: 写接口与公开只读接口

## 控制台 API 前缀

原 `/api/console/*` 全部改为 `/console/api/*`，路径后缀保持不变。未认证返回 `401`。

示例：

- `POST /console/api/notes/batch`
- `PATCH /console/api/user/profile`
- `GET /console/api/notes/children`

旧地址 `/api/console/*` 返回 404。

## 从公开前缀迁出的写接口

| 方法 | 新地址 | 旧地址 | 说明 |
| --- | --- | --- | --- |
| POST | `/console/api/channel/avatar/[channelId]` | `/api/channel/avatar/[channelId]` | 上传频道头像，需登录且为频道所有者 |
| DELETE | `/console/api/files/[noteId]/[filename]` | `/api/files/[noteId]/[filename]` | 删除附件，需登录且为笔记所有者或管理员 |

## 保持公开的只读接口

| 方法 | 地址 | 说明 |
| --- | --- | --- |
| GET | `/api/channel/avatar/[channelId]` | 公开频道头像 |
| GET | `/api/files/[noteId]/[filename]` | 已发布附件匿名可读；所有者/管理员可预览未公开附件 |
