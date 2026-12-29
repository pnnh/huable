# Research: 目录索引与浏览下推

- Decision: 新增 `directory_entries`，浏览查询按父路径读取当前页。
- Rationale: 仅把分组改到 `parent_path` 时，大频道根目录仍要扫描数万文件；首页会按频道重复该扫描。
- Alternatives considered: 只改 SQL 分组、只缓存首页、把首页改成频道卡片。前两者不能同时解决大目录，后者会改变已确认的首页规则。
