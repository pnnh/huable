# Data Model: 精简为中英双语（移除西班牙语与法语）

本功能不改变数据库 schema，也不引入新的持久化实体（见 spec.md 的 Assumptions：用户生成内容不与语言字段绑定）。
涉及的“数据”均为静态配置/内容，随代码一起部署，因此本文档记录的是**配置形态**而非数据库表结构。

## 配置实体：受支持语言集合（`src/lib/language.ts`）

| 字段/常量 | 变更前 | 变更后 |
| ----------- | -------- | -------- |
| `LangKey`（联合类型） | `en \| es \| fr \| zh` | `en \| zh` |
| `supportedLanguages`（数组，`{ key, name }[]`） | 4 项 | 2 项：`en`（English）、`zh`（简体中文） |
| `defaultLanguage` | `en` | 不变（`en`） |

**校验规则（不变，依赖数组内容自动生效）**：

- `isValidLang(lang)`：`supportedKeys.includes(lang)`；集合收缩后，`es`/`fr` 自动判定为无效。
- `getTargetLang(rawLang, fallback)`：协商仅在 `supportedKeys` 范围内匹配；无法匹配保留语言时回退到英语。

**状态转换**：

```text
[语言常量存在于 supportedLanguages] --本功能移除 es/fr--> [语言常量不存在]
  → isValidLang() 对应返回 false → 所有 /{lang}/... 路由的 notFound() 守卫触发 → 标准 404
  → generateStaticParams() 不再为其生成静态页面
  → LanguageSelector 下拉框不再渲染其选项
  → getTargetLang() 不再匹配到它，回退到默认英语
```

## 配置实体：翻译文案文件（`src/locales/*.json`）

| 文件 | 操作 |
|------|------|
| `en.json`、`zh.json` | 保留，不变更内容 |
| `es.json`、`fr.json` | 删除 |

`src/lib/i18n.ts` 中的 `locales: Record<LangKey, LocaleMessages>` 会因 `LangKey` 收缩而在 TypeScript 编译期自动要求移除对应的
`import`/映射条目。

## 配置实体：工具/隐私政策的多语言内容（`src/data/tools.ts`、`src/data/privacy.ts`）

- `tools.ts` 使用 `LangMap = Record<LangKey, string>` 与 `LangMapArray = Record<LangKey, string[]>`，`LangKey` 收缩后编译期会强制要求移除多余的 `es`/`fr` 键。
- 英语与简体中文工具文案中关于语言数量/语种列表的描述同步改为仅支持中英。
- `privacy.ts` 使用 `Record<LangKey, PrivacyContent>`，同样必须删除 `es`/`fr` 内容块。当前没有页面引用该文件，但仍需保持类型一致。

## 配置实体：日期本地化映射（`src/components/NotesTreeTable.tsx` 的 `DATE_LOCALE`）

`DATE_LOCALE: Record<LangKey, string>` 因 `LangKey` 收缩而在编译期自动要求移除 `es`/`fr` 2 个条目。
