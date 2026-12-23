# Research: 数据库工具目录

## 1. 公开列表数据源

**Decision**: `/[lang]/tools` 改为服务端读取 `tools` 表，删除 `src/data/tools.ts`。

**Rationale**: 需求明确要求从 tools 表读取，写死列表必须下线。

**Alternatives considered**: 继续用静态文件并同步到表 — 与「表从空开始」冲突。

## 2. 详情页

**Decision**: 删除 `src/app/[lang]/tools/[tool]/page.tsx`，旧地址由框架返回 404。

**Rationale**: 需求要求只保留列表页。

**Alternatives considered**: 保留路由并 404（旧笔记做法）— 用户要求移除页面；直接删除即可得到 404。

## 3. 控制台写路径

**Decision**: 列表/新建/编辑页通过 `/console/api/tools` 读写，表单在客户端提交并显示错误。

**Rationale**: 频道保存仍用会 throw 的 Server Action；新建笔记刚因同类写法崩溃。工具校验失败应返回表单错误。

**Alternatives considered**: 复用频道 Server Action — 校验失败体验差。

## 4. URL 校验

**Decision**: `new URL(value)` 且 protocol 仅为 `http:` / `https:`。

**Rationale**: 用户要求仅 http/https 绝对地址。

**Alternatives considered**: 允许相对路径 — 已否决。

## 5. 权限

**Decision**: 页面非 admin `redirect("/console")`；API 非 admin 返回 403。

**Rationale**: 与 `/console/users`、`/console/approvals` 页面行为一致；写接口必须服务端再拦一层。

**Alternatives considered**: 非 admin 返回 404 — 与现有 admin 页不一致。

## 6. 迁移

**Decision**: 新增 `0010_tools.sql` 只建空表，不插入旧 6 个工具。

**Rationale**: 用户选择空表起步。
