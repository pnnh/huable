# Implementation Plan: 精简为中英双语（移除西班牙语与法语）

**Branch**: `007-keep-en-zh` | **Date**: 2026-12-22 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/007-keep-en-zh/spec.md`

## Summary

将站点受支持语言集合从现有 4 种缩减为 2 种（保留 `en`/`zh`，移除 `es`/`fr`），默认语言保持英语。核心改动是从
`src/lib/language.ts` 的语言常量与 `supportedLanguages` 列表中移除西班牙语与法语——由于语言切换下拉框、`generateStaticParams`
静态路由生成、根路径自动语言检测均已是数据驱动实现，移除后会自动收敛。同时删除 2 个对应的 `src/locales/*.json` 文件、
更新 `src/lib/i18n.ts` 的导入与映射、从 `src/data/tools.ts`/`src/data/privacy.ts` 移除西语/法语内容，并把工具介绍中
“4 种语言 / 西班牙语 / 法语”的描述改为仅支持中英。已下线语言的旧 URL 依赖现有的 `isValidLang` 守卫自然返回标准 404。

## Technical Context

**Language/Version**: TypeScript 5（strict），Next.js 16 App Router，React 19

**Primary Dependencies**: 无新增依赖；复用现有 `accept-language` 库与既有的 `t()`/`LangKey`/`supportedLanguages` 数据驱动模式

**Storage**: 不涉及。用户生成内容（`users`/`channels`/`notes` 等表）不含语言字段，本功能不改动数据库 schema，无需迁移

**Testing**: Vitest + `@testing-library/react`；更新 `src/lib/language.test.ts`、`src/lib/i18n.test.ts`、`src/components/ToolGrid.test.tsx`；同步更新 `e2e/public-home.spec.ts` 中的语言前缀断言

**Target Platform**: Cloudflare Workers（OpenNext 部署）与本地 `next dev`，与现状一致，无平台差异

**Project Type**: 单体 Next.js 全栈应用，沿用现有 `src/lib`/`src/locales`/`src/data`/`src/components` 结构，不新增目录

**Performance Goals**: 无专门指标；静态生成页面数量随语言数从 4 降为 2 而减少（构建产物变小，属于正向影响，非目标）

**Constraints**: 移除操作 MUST NOT 影响保留的英语/简体中文现有页面与功能（FR-009）；已下线语言的旧 URL MUST 表现为标准 404，不做重定向（FR-005）；工具文案 MUST 改为仅支持中英（FR-008）；默认语言 MUST 保持英语（FR-007）

**Scale/Scope**: 纯前端/静态内容与配置变更；涉及文件：`src/lib/language.ts`、`src/lib/i18n.ts`、2 个 `src/locales/*.json`（删除）、`src/data/tools.ts`、`src/data/privacy.ts`、`src/components/NotesTreeTable.tsx`、相关测试文件、`README.md`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

对照 [constitution.md](../../.specify/memory/constitution.md) 逐条检查：

- 第 I 条（语言规范）：本计划及后续 tasks.md 均以简体中文撰写 — **PASS**。
- 第 II 条（上下文优先）：已阅读 README.md 与 `src/lib/language.ts`/`src/lib/i18n.ts`/`src/data/*` 等相关源码 — **PASS**。
- 第 III/IV 条（精准手术式修改 / 简洁优先）：改动范围严格限定于移除 2 种语言及同步工具文案，不做无关重构 — **PASS**。
- 第 VI 条（需求诚实性与澄清优先）：旧 URL 处理方式、工具文案同步、默认英语均已与用户确认 — **PASS**。
- **技术栈与依赖约束（Section 2）**：⚠️ **FAIL** — 该章节明确写明“国际化：支持 `en`、`es`、`fr`、`zh` 共 4 种语言”，与本功能“缩减为 2 种语言”的目标直接冲突。

**门禁裁决**：用户已通过显式请求授权此次语言精简（满足第 VI 条“未经明确授权不得变更”的例外条件），本计划带着已记录的宪法冲突继续执行。该冲突及其解决方式记录在下方 Complexity Tracking 中。

**Re-check (Post-Phase 1)**：Phase 1 设计产出未引入新的架构复杂度或额外宪法冲突；唯一已知冲突（技术栈章节的语言列表）维持原样，待实现完成后通过独立的 `/speckit.constitution` 修订闭环。

## Project Structure

### Documentation (this feature)

```text
specs/007-keep-en-zh/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

（本功能不涉及对外接口/契约变更，故不生成 `contracts/` 目录。）

### Source Code (repository root)

```text
src/
├── lib/
│   ├── language.ts          # 改造：移除 langEs/langFr 常量与 LangKey 联合类型分支，
│   │                         #       supportedLanguages 数组仅保留 en/zh 2 项
│   ├── language.test.ts     # 改造：语言数量与协商断言改为仅覆盖 en/zh
│   ├── i18n.ts               # 改造：移除 es/fr 的导入与 locales 映射条目
│   └── i18n.test.ts          # 改造：移除以法语作为测试输入的用例
├── locales/
│   ├── es.json               # 删除
│   └── fr.json               # 删除
├── data/
│   ├── tools.ts               # 改造：每个工具条目移除 es/fr 字段；中英文案中的语言范围改为仅中英
│   └── privacy.ts             # 改造：移除 es/fr 对应内容块
└── components/
    ├── NotesTreeTable.tsx      # 改造：DATE_LOCALE 映射移除 es/fr
    └── ToolGrid.test.tsx       # 改造：测试数据移除 es/fr 字段

e2e/public-home.spec.ts         # 改造：根路径重定向断言只接受 en/zh
README.md                       # 改造：语言数量/列表说明更新为 2 种（en、zh）
```

**Structure Decision**：不新增任何目录或模块，改动完全落在现有的 `src/lib`、`src/locales`、`src/data`、`src/components`、测试与 README 中。`generateStaticParams`（`[lang]/layout.tsx`、`tools/[tool]/page.tsx`）与语言切换下拉框（`LanguageSelector.tsx`）均已是基于 `supportedLanguages` 的数据驱动实现，`src/lib/language.ts` 收缩后自动生效，无需单独修改。当前代码中不存在隐私政策页面路由，`privacy.ts` 仍因 `Record<LangKey, ...>` 类型约束需要同步收缩。

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Constitution 技术栈章节仍写“支持 4 种语言”，与本功能目标（2 种）冲突 | 用户已显式授权本次语言精简，属于第 VI 条“经明确授权”的变更；宪法修订是独立的治理动作 | 若强制先修订宪法再实现，会将治理流程与功能实现强绑定；记录冲突并在实现完成后做 MINOR 修订更简单 |

**Follow-up（不属于本功能 tasks.md 范围，但需在实现完成后执行）**：运行 `/speckit.constitution`，将“国际化”一行的语言列表从 4 种更新为 `en`、`zh` 2 种，版本号按 MINOR 递增。
