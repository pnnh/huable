# Research: 精简为中英双语（移除西班牙语与法语）

## 1. 语言路由与静态生成机制现状

**Decision**: 确认 `src/lib/language.ts` 的 `supportedLanguages`（及派生的 `LangKey` 联合类型）是唯一的语言集合权威来源；`LanguageSelector.tsx`（下拉框选项）、`[lang]/layout.tsx`、`tools/[tool]/page.tsx` 的 `generateStaticParams`、根路径 `page.tsx` 的 `getTargetLang` 自动检测均直接遍历/查询该数据源，未硬编码语言列表。因此只需收缩 `src/lib/language.ts` 中的常量与数组，其余路由生成与 UI 入口会自动收敛为 2 种语言，无需逐个修改页面。

**Rationale**: 避免在多处重复维护语言集合，验证了“改一处、处处生效”的现状架构，符合精准手术式修改原则（Constitution III）。

**Alternatives considered**: 逐个页面硬编码移除西语/法语分支 — 拒绝，因为现状本就是数据驱动，额外分支属于不必要的复杂度。

## 2. 已下线语言旧 URL 的处理

**Decision**: 不新增任何重定向或自定义错误页面逻辑。各 `/{lang}/...` 页面组件已在入口处执行 `if (!isValidLang(lang)) notFound();`；一旦 `es`/`fr` 从 `LangKey`/`supportedLanguages` 中移除，`isValidLang` 对这两个值自动返回 `false`，触发标准 404，与访问任意其他不支持的语言前缀（如 `/xx/`）完全一致。

**Rationale**: 与用户确认的“返回标准 404，不做重定向”结论完全吻合，且零新增代码，符合简洁优先原则（Constitution IV）。

**Alternatives considered**: 新增 301 重定向 — 已被用户否决，不再评估。

## 3. 浏览器语言自动检测的降级行为

**Decision**: 不修改 `getTargetLang`/`acceptLanguage.languages(supportedKeys)` 的实现。语言集合收缩后，`es`/`fr` 自动不再出现在 `supportedKeys` 中。实现阶段需实测 `Accept-Language: es` / `fr` 访问 `/` 的重定向目标，预期回退到默认语言英语；`zh-CN`/`zh` 仍导向 `/zh/`；`zh-TW` 因与 `zh` 共享语言家族，预期仍导向 `/zh/`。

**Rationale**: 现状实现已经是通用协商逻辑。上次 003 的研究笔记曾假设“未匹配则返回调用方 fallback”，但现有单测表明无匹配时底层库可能直接返回已配置列表的第一项（当前为 `en`）。无论走 fallback 还是列表首项，本功能默认语言都是英语，用户可感知结果一致。不新增特殊分支。

**Alternatives considered**: 为西语/法语编写显式回退映射 — 拒绝，通用协商已覆盖该需求。

## 4. 待清理内容的范围盘点

**Decision**: 需要清理的位置汇总（通过全仓库检索确认）：

- `src/lib/language.ts`：`langEs`/`langFr` 常量、`LangKey` 联合类型分支、`supportedLanguages` 数组条目。
- `src/lib/i18n.ts`：`es`/`fr` 的 import 与 `locales` 映射条目。
- `src/locales/es.json`、`fr.json`：整个文件删除。
- `src/data/tools.ts`：每个工具条目中对应 `es`/`fr` 字段；英语与简体中文文案中“4 种语言 / 西班牙语 / 法语”描述改为仅支持中英。
- `src/data/privacy.ts`：`es`/`fr` 内容块。该文件当前没有页面引用，但仍受 `Record<LangKey, PrivacyContent>` 约束，必须同步收缩。
- `src/components/NotesTreeTable.tsx`：`DATE_LOCALE` 映射中的 `es`/`fr`。
- 测试：`src/lib/language.test.ts`、`src/lib/i18n.test.ts`、`src/components/ToolGrid.test.tsx`、`e2e/public-home.spec.ts`。
- `README.md`：语言数量/列表说明更新为 2 种。当前 README 仍写着 4 语言工具内容、`zh-TW.json`、8 语言隐私政策，本身已过时；本功能只修正与语言范围直接相关的描述。

**Rationale**: 通过全仓库检索而非凭经验猜测，确保覆盖完整，避免遗漏导致 TypeScript 类型报错或运行时引用不存在的 JSON 文件。

**Alternatives considered**: 无（这是穷举式盘点，非设计选择）。

## 5. 工具文案中的语言范围描述

**Decision**: 删除 `es`/`fr` 字段后，同步改写保留语言中的语言支持描述，统一为仅支持中文与英文。涉及 BaseX、CryptoX、RandomX、Timeis、WeJSON 的 features/detail 文案；HashX 当前文案未声称 4 种语言，无需为语言范围改写。

**Rationale**: 用户明确要求工具文案同步修改。只删西语/法语字段但保留“4 languages / 西班牙语、法语”会造成产品信息不一致。

**Alternatives considered**: 只删除 `es`/`fr` 键、不改中英文案 — 拒绝，因为与 FR-008 冲突。

## 6. 与项目宪法（constitution.md）的冲突处理

**Decision**: 本功能与 `constitution.md`「技术栈与依赖约束」章节中“支持 4 种语言”的表述冲突。按 plan.md 的 Constitution Check 记录，本次实现照常推进，冲突记录在 Complexity Tracking 中，实现完成后作为独立收尾项运行 `/speckit.constitution` 做 MINOR 版本修订。

**Rationale**: 用户已明确授权此次变更；治理文档修订与功能代码实现分属不同性质的变更。

**Alternatives considered**: 先阻塞本计划、要求用户先修订宪法 — 拒绝，因为会增加不必要的流程摩擦，且用户意图已经明确。
