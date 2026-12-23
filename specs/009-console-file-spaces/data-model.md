# Data Model: 控制台文件空间与主文件模型

## channels

沿用现有字段。新增同一 `user_id` 下 `name` 唯一，区分大小写。

## files

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| user_id | 所有者 |
| channel_id | 可空，空表示私有空间 |
| space_key | `channel_id` 或 `private` |
| key | 完整路径 |
| mime_type | 识别后的类型 |
| size | 字节数 |
| body | 检索扩展字段，本阶段默认空字符串 |
| approval_status | draft / pending / approved / rejected |
| created_at / updated_at | 毫秒时间戳 |

唯一约束：`(user_id, space_key, key)`。

`.keep` 的 Key 形如 `photos/.keep`。

## file_attachments

| 字段 | 说明 |
| --- | --- |
| id | 主键 |
| file_id | 主文件，级联删除 |
| filename | 附件文件名 |
| mime_type | 类型 |
| size | 字节数 |
| created_at | 毫秒时间戳 |

唯一约束：`(file_id, filename)`。

## approval_events

`type` 取值改为 `file` | `channel`。`note_id` 改为 `file_id`。

## 删除的旧实体

- `notes`
- `note_attachments`

## 状态

- 保存、改 Key、改频道：`draft`，并作废未处理审批
- 私有文件不可进入 pending/approved
- 频道内发布：非管理员 `pending`，管理员 `approved`
