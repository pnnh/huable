# Research: 计数与空目录维护

- Decision: 频道保存文件计数；空目录删除只检查是否存在内容文件。
- Rationale: 现场聚合会扫描大频道全部文件；读出整棵子树会把大量行装进请求内存。
- Alternatives considered: 继续现场 COUNT、删除前加载全部子文件。两者都随目录规模线性增长。
