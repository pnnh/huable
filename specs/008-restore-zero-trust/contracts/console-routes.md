# Contract: 控制台路由与语言

## 页面

| 新地址 | 旧地址 | 未命中旧地址时 |
| --- | --- | --- |
| `/console` | `/{lang}/console` | 404 |
| `/console/channels` 等子页 | `/{lang}/console/...` | 404 |
| `/console/signin` | `/{lang}/signin` | 404 |
| `/console/signout` | `/{lang}/signout` | 404 |

控制台 URL 不含语言段。页面语言按 `lang` cookie → `Accept-Language` → `en` 解析。

## 语言切换

- 公开页下拉框：写入 `lang` cookie，并跳转到 `/{lang}/...`
- 控制台下拉框：写入 `lang` cookie，刷新当前 `/console` 地址
- 直接打开任意 URL：不写 cookie

## 公开页

`/{lang}/`、频道、笔记、工具等公开地址保持不变。顶部控制台入口指向 `/console`。
