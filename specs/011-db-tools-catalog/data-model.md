# Data Model: 数据库工具目录

## tools

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `id` | text | 主键，创建时由 `createId()` 生成 |
| `title` | text | 非空，去首尾空格 |
| `intro` | text | 非空，去首尾空格 |
| `url` | text | 非空，必须是 http/https 绝对地址 |

无其它列。无外键。不导入旧静态工具。

## 校验

- 创建与更新共用同一套字段校验。
- URL 先 trim，再用 URL 解析；协议不是 http/https 则拒绝。
- 删除按 `id` 进行；不存在则 404。

## 读取

- 公开列表与控制台列表读取全部行，按 `id` 升序（`createId()` 为时间有序）。
