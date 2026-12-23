# Quickstart: 精简为中英双语（移除西班牙语与法语）验证指南

本指南用于端到端验证本功能，不包含实现代码。详细配置变更见 [data-model.md](./data-model.md)，技术决策见 [research.md](./research.md)。

## 前置条件

```bash
pnpm install
pnpm test    # 确认基线测试通过后再开始改动
```

## 场景一：语言切换下拉框只展示英语和简体中文（对应 User Story 1）

```bash
pnpm dev
```

1. 打开 `http://localhost:7500/en/`，点击页头语言切换下拉框。
2. **预期**：下拉框中只出现 2 个选项——English、简体中文，不再出现 Español、Français。
3. 切换到 `zh`，确认页面正确跳转且文案为简体中文，无西班牙语/法语界面文案残留。
4. 打开工具详情页（如 `/en/tools/basex`），重复步骤 2-3。

## 场景二：已下线语言的旧 URL 返回标准 404（对应 User Story 2）

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:7500/es/
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:7500/fr/tools/basex
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:7500/es/channels
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:7500/xx/   # 对照组：从未支持过的语言前缀
```

**预期**：以上 4 个请求全部返回 `404`，且已下线语言与对照组 `xx` 的返回结果完全一致；响应中不出现指向 `/en/` 或 `/zh/` 的重定向。

## 场景三：浏览器语言自动检测优雅降级（对应 User Story 3）

```bash
curl -s -D - -o /dev/null -H "Accept-Language: es" http://localhost:7500/ | grep -i location
curl -s -D - -o /dev/null -H "Accept-Language: fr" http://localhost:7500/ | grep -i location
curl -s -D - -o /dev/null -H "Accept-Language: zh-CN" http://localhost:7500/ | grep -i location
curl -s -D - -o /dev/null -H "Accept-Language: en" http://localhost:7500/ | grep -i location
curl -s -D - -o /dev/null -H "Accept-Language: zh-TW" http://localhost:7500/ | grep -i location
```

**预期**：`es`/`fr`/`en` 的重定向目标均为 `/en/`；`zh-CN` 导向 `/zh/`；`zh-TW` 因与 `zh` 共享主语言子标签，沿用现有协商行为导向 `/zh/`。

## 场景四：工具介绍只描述中英双语（对应 User Story 4）

1. 打开 `/en/tools/basex`、`/en/tools/timeis`、`/zh/tools/basex`、`/zh/tools/timeis`。
2. **预期**：英语页出现中英双语相关描述，简体中文页同样只描述中文与英文；页面中不再出现 “4 languages”、“4 种语言”、西班牙语、法语。

## 场景五：保留语言与既有功能不受影响（对应 FR-009、SC-003）

```bash
pnpm test
pnpm build
```

**预期**：

- `pnpm test` 全部通过（含更新后的 `language.test.ts`、`i18n.test.ts`、`ToolGrid.test.tsx`）。
- `pnpm build` 成功，不出现 TypeScript 类型错误。

## 验证通过标准

以上五个场景全部符合预期，即视为本功能实现满足 spec.md 的 Success Criteria（SC-001 ～ SC-005）。
