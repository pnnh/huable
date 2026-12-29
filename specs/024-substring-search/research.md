# Research: 子串搜索索引

- Decision: 使用 FTS5 trigram 索引路径和正文；短词回退到现有子串匹配。
- Rationale: `LIKE %q%` 会扫描全部已审核文件。默认分词无法让 `arrow` 命中 `IconTargetArrow.svg`。trigram 可保留子串语义，但 1 到 2 个字符无法匹配。
- Alternatives considered: 默认 FTS 分词、外部搜索服务、只搜前缀。前两者会改变结果或引入依赖，后者会缩小现有搜索范围。
