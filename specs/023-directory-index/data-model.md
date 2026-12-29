# Data Model: 目录索引与浏览下推

## directory_entries

- `id`、`user_id`、`space_key`、`channel_id`
- `parent_path`、`name`、`path`
- `kind`：`directory` 或 `file`
- `file_id`、`mime_type`、`approval_status`
- `public_visible`：公开页是否展示
- `updated_at`

同一所有者空间内 `path` 唯一。公开目录页读取 `channel_id + public_visible + parent_path`；控制台读取 `user_id + space_key + parent_path`。
