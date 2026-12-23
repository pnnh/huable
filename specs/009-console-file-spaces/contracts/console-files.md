# Contract: 控制台文件接口

所有写接口位于 `/console/api`，需要控制台登录。

## 页面

- `GET /console`：空间入口，列出私有空间和频道
- `GET /console/spaces/private?path=`：私有空间目录树
- `GET /console/channels/{channelId}/files?path=`：频道目录树
- `GET /console/files/{fileId}`：主文件编辑页

## 接口

- `POST /console/api/files`：新建笔记类文件，字段 `key`、`channelId?`、`body?`
- `POST /console/api/files/upload`：上传主文件，字段 `file`、`channelId?`、`path?`
- `POST /console/api/files/folders`：新建空文件夹，字段 `name`、`channelId?`、`path?`
- `GET /console/api/files/children?channelId=&path=`：当前目录子项
- `PATCH /console/api/files/{fileId}`：保存 Key、正文、频道；改频道或保存后回 draft
- `POST /console/api/files/{fileId}/publish`：仅当已关联频道
- `DELETE /console/api/files/{fileId}`：删除主文件及附件；若 Key 为文件夹占位或前缀删除，删除该目录下全部文件
- `POST /console/api/files/{fileId}/attachments`：上传附件
- `GET /console/api/files/{fileId}/attachments`：附件列表
- `DELETE /console/api/files/{fileId}/attachments/{filename}`：删除附件
- `DELETE /console/api/channels/{channelId}`：频道内仍有文件时返回 409

## 错误

- `400` 路径非法、缺扩展名、超限
- `404` 文件或频道不存在
- `409` Key 冲突、附件重名、频道非空、频道重名
