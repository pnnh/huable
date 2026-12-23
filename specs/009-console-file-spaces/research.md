# Research: 控制台文件空间与主文件模型

## 主文件表替换 notes

- Decision: 新建 `files` 与 `file_attachments`，删除 `notes`、`note_attachments`，审批事件改为关联 `file_id`。
- Rationale: 用户确认不兼容旧数据；目录改为虚拟路径后，`parent_id` 和 `mime_type=directory` 不再成立。
- Alternatives considered: 继续扩展 `notes` 表。表名和目录语义会长期误导，放弃。

## 私有空间唯一约束

- Decision: 增加 `space_key` 字段，值为 `channel_id` 或固定哨兵 `private`，并对 `(user_id, space_key, key)` 建唯一索引。
- Rationale: SQLite/D1 的 UNIQUE 把多个 NULL 视为互不相同，不能直接用可空 `channel_id`。
- Alternatives considered: 表达式索引。Drizzle/D1 可移植性较差。

## 存储键

- Decision: 主文件对象键 `files/{fileId}`，附件 `files/{fileId}/attachments/{filename}`。
- Rationale: 公开访问走文件 ID，用户路径只作元数据。
- Alternatives considered: 用用户 Key 当对象键。重命名和跨空间移动会变成对象搬迁。

## 虚拟目录列举

- Decision: 按当前 `path` 前缀查询该空间全部文件，再在内存中折叠出直接子文件夹和子文件。
- Rationale: 单用户单空间文件量可控，实现简单。
- Alternatives considered: 每次只查一层 SQL。仍要处理 `.keep` 和前缀，收益不大。

## 频道删除

- Decision: 删除前统计该频道文件数，大于 0 则拒绝；界面禁用删除按钮。
- Rationale: 用户明确要求先手动移空，本期不做批量移动。
- Alternatives considered: 删除时事务内批量改私有。用户已否定，避免长事务和重名冲突。
