import type { LangKey } from "@/lib/language";

export type LangMap = Record<LangKey, string>;
export type LangMapArray = Record<LangKey, string[]>;

export interface ToolData {
  id: string;
  url: string;
  logo: string;
  name: LangMap;
  description: LangMap;
  features: LangMapArray;
  detail: LangMap;
  tags: string[];
}

export const tools: ToolData[] = [
  {
    id: "basex",
    url: "https://basex.huable.xyz",
    logo: "/images/basex/logo.png",
    tags: ["encoding", "base64", "base58", "base32", "hex"],
    name: {
      en: "BaseX",
      zh: "BaseX",
    },
    description: {
      en: "Browser-based Base encoding & decoding toolkit — Base64, Base32, Base58, and Hex, all processed locally.",
      zh: "基于浏览器的 Base 编解码工具集 — 支持 Base64、Base32、Base58 和 Hex，所有数据本地处理。",
    },
    features: {
      en: [
        "Base64 (standard, URL-safe, padding variants)",
        "Base32 (RFC, Crockford, hex alphabet)",
        "Base58 (Bitcoin, XRP, Monero, Flickr, Base58Check)",
        "Hex / Base16 encoding and decoding",
        "Text, hex-byte, and small-file input modes",
        "Encoding history for each tool — revisit any past result with one click",
        "Available in Chinese and English, auto-matched to your browser",
        "Works offline after first load; installable to your home screen",
      ],
      zh: [
        "Base64（标准、URL 安全、padding 变种）",
        "Base32（RFC、Crockford、hex 字母表等）",
        "Base58（比特币、XRP、Monero、Flickr、Base58Check）",
        "Hex / Base16 编解码",
        "支持文本、十六进制字节、小文件输入",
        "各工具独立编码历史 — 一键回溯任意历史结果",
        "支持中文和英语，自动匹配浏览器语言",
        "首次加载后可离线使用；支持安装至主屏幕",
      ],
    },
    detail: {
      en: "BaseX is a privacy-first Base encoding and decoding toolkit that runs entirely in your browser. It supports Base64 (including URL-safe and padding variants), Base32 (RFC, Crockford, hex alphabet, and more), Base58 (Bitcoin, XRP, Monero, Flickr, and Base58Check with SHA-256 verification), and Hex/Base16. You can encode or decode text, raw hex bytes, or small files up to 2 MB. Every operation is saved to a per-tool history so you can revisit past results. The app is available in Chinese and English, automatically matched to your browser, and works fully offline after first load.",
      zh: "BaseX 是一款完全在浏览器中运行的 Base 编解码工具集，注重数据隐私。支持 Base64（含 URL 安全与 padding 变种）、Base32（RFC、Crockford、hex 字母表等多种格式）、Base58（比特币、XRP、Monero、Flickr、含 SHA-256 校验的 Base58Check）以及 Hex/Base16。可对文本、原始十六进字节或最大 2MB 的小文件进行编解码。每次操作结果都保存至各工具的历史记录，便于随时回溯。界面支持中文和英语，自动匹配浏览器语言，并支持首次加载后离线使用。",
    },
  },
  {
    id: "cryptox",
    url: "https://cryptox.huable.xyz",
    logo: "/images/cryptox/logo.png",
    tags: ["encryption", "AES", "RSA", "cryptography"],
    name: {
      en: "CryptoX",
      zh: "CryptoX",
    },
    description: {
      en: "Secure online encryption & decryption — AES symmetric encryption with configurable key lengths, RSA asymmetric encryption with key pair generation, all processed server-side.",
      zh: "安全的在线加解密工具 — 支持可配置密钥长度的 AES 对称加密和带密钥对生成的 RSA 非对称加密。",
    },
    features: {
      en: [
        "AES encryption & decryption with random key generation (16/24/32 byte keys)",
        "RSA encryption & decryption with public/private key pair generation",
        "All encryption runs on the server — your plaintext and keys are never exposed in the browser",
      ],
      zh: [
        "AES 加解密，支持随机密钥生成（16/24/32 字节）",
        "RSA 加解密，支持公私钥对生成",
        "所有加密运算在服务端执行，明文与密钥不在浏览器中暴露",
      ],
    },
    detail: {
      en: "CryptoX is a secure online encryption and decryption tool. Unlike browser-only tools, CryptoX processes all cryptographic operations on the server, so your sensitive keys and plaintext are never exposed in the browser. It supports AES symmetric encryption with configurable key lengths (16, 24, or 32 bytes) and random key generation, as well as RSA asymmetric encryption with full public/private key pair generation. The tool is available in Chinese and English.",
      zh: "CryptoX 是一款安全的在线加解密工具。与纯浏览器工具不同，CryptoX 将所有加密运算放在服务端执行，您的敏感密钥和明文不会在浏览器中暴露。支持 AES 对称加密（可配置密钥長度 16/24/32 字节，支持随机密钥生成）和 RSA 非对称加密（支持公私钥对完整生成）。工具支持中文和英语。",
    },
  },
  {
    id: "hashx",
    url: "https://hashx.huable.xyz",
    logo: "/images/hashx/logo.png",
    tags: ["hash", "MD5", "SHA256", "BLAKE3", "checksum"],
    name: {
      en: "HashX",
      zh: "HashX",
    },
    description: {
      en: "Fast, privacy-first hash toolkit running entirely in your browser — MD5, SHA-1/256/512, SHA-3, BLAKE2b, BLAKE3, RIPEMD-160, and HMAC.",
      zh: "完全在浏览器中运行的高速隐私哈希工具集 — 支持 MD5、SHA-1/256/512、SHA-3、BLAKE2b、BLAKE3、RIPEMD-160 和 HMAC。",
    },
    features: {
      en: [
        "MD5, SHA-1, SHA-256, SHA-512 (legacy and modern standards)",
        "SHA-3 (224/256/384/512 bit) and Keccak-256",
        "BLAKE2b (128–512 bit, configurable output length)",
        "BLAKE3 (256 bit, extremely fast Merkle-tree based)",
        "RIPEMD-160 (used in Bitcoin address derivation)",
        "HMAC with any supported algorithm",
        "Text, file (up to 100 MB), and batch input modes",
        "Output as Hex (lower/upper), Base64, or Base64url",
        "Hash verification — paste expected hash to check instantly",
        "Last 20 computations stored locally with one-click copy",
        "Works offline after first load; installable to your home screen",
      ],
      zh: [
        "MD5、SHA-1、SHA-256、SHA-512（传统与现代标准）",
        "SHA-3（224/256/384/512 位）及 Keccak-256",
        "BLAKE2b（128–512 位，可配置输出长度）",
        "BLAKE3（256 位，基于 Merkle 树的极速算法）",
        "RIPEMD-160（用于比特币地址推导）",
        "支持所有算法的 HMAC 消息认证",
        "文本、文件（最大 100MB）和批量输入模式",
        "输出格式：Hex（大/小写）、Base64、Base64url",
        "哈希校验 — 粘贴预期值即可即时比对",
        "本地保存最近 20 条记录，支持一键复制",
        "首次加载后可离线使用；支持安装至主屏幕",
      ],
    },
    detail: {
      en: "HashX is a fast, privacy-first hash computation toolkit that runs 100% in your browser — no data is ever sent to a server. It supports a comprehensive range of algorithms: MD5 and SHA-1 for legacy compatibility, SHA-256 and SHA-512 for modern security, SHA-3 (224/256/384/512 bit, including Keccak-256), BLAKE2b with configurable output length, BLAKE3 (the fastest modern hash), RIPEMD-160 for Bitcoin-related use cases, and HMAC for message authentication. You can hash text with selectable character encoding, large files up to 100 MB via drag-and-drop, or process multiple values at once in batch mode with CSV export. The output can be formatted as lowercase/uppercase hex, Base64, or Base64url. A built-in hash verifier lets you paste an expected digest for instant comparison. The app works fully offline after first load.",
      zh: "HashX 是一款完全在浏览器中运行的高速哈希计算工具集，所有数据均不上传服务器。支持 MD5、SHA-1（兼容传统场景）、SHA-256、SHA-512（现代安全标准）、SHA-3（含 Keccak-256）、可配置输出长度的 BLAKE2b、极速的 BLAKE3，以及用于比特币地址推导的 RIPEMD-160，还支持任意算法的 HMAC 消息认证。可对文本、最大 100MB 的大文件进行哈希计算，或通过批量模式一次性处理多条数据并导出 CSV。内置哈希校验功能，支持即时比对预期摘要。首次加载后可完全离线使用。",
    },
  },
  {
    id: "randomx",
    url: "https://randomx.huable.xyz",
    logo: "/images/randomx/logo.png",
    tags: ["random", "password", "UUID", "color", "number"],
    name: {
      en: "RandomX",
      zh: "RandomX",
    },
    description: {
      en: "A random-generation toolkit — passwords, numbers, colors (HEX/RGB/HSL), and UUIDs (v1/v4/v5/v7) with batch generation and history.",
      zh: "随机生成工具集 — 密码、数字、颜色（HEX/RGB/HSL）和 UUID（v1/v4/v5/v7），支持批量生成和历史记录。",
    },
    features: {
      en: [
        "Password generator — uppercase, lowercase, digits, special chars; 4–64 characters; strength meter",
        "Number generator — integers or decimals, custom range, non-repeating mode, batch up to 1000",
        "Color generator — HEX, RGB, HSL formats with automatic conversion; large preview; batch up to 100",
        "UUID generator — v1, v4, v5, v7 (RFC 4122 compliant); batch generation",
        "Generation history for each tool",
        "Available in Chinese and English",
      ],
      zh: [
        "密码生成器 — 大/小写字母、数字、特殊字符；4–64 位；密码强度评估",
        "数字生成器 — 整数/小数，自定义范围，不重复模式，最多批量 1000 条",
        "颜色生成器 — HEX/RGB/HSL 格式，自动转换，大尺寸预览，最多批量 100 条",
        "UUID 生成器 — v1/v4/v5/v7（符合 RFC 4122），支持批量生成",
        "各工具独立生成历史记录",
        "支持中文和英语界面",
      ],
    },
    detail: {
      en: "RandomX is a collection of random-generation utilities. The password generator creates cryptographically-inspired random passwords with customizable character sets (uppercase, lowercase, digits, special characters), length from 4 to 64 characters, batch generation, and a real-time strength meter. The number generator handles both integers and decimals with custom ranges, a unique non-repeating mode, and batch output up to 1000 values. The color generator produces random colors in HEX, RGB, and HSL formats with automatic cross-format conversion, a large color swatch preview, and batch support up to 100. The UUID generator creates RFC 4122-compliant UUIDs in versions 1, 4, 5, and 7. Each tool maintains its own generation history. The interface supports Chinese and English.",
      zh: "RandomX 是一套随机生成工具集。密码生成器支持可定制字符集（大/小写字母、数字、特殊字符）、4–64 位長度、批量生成以及实时强度评估。数字生成器支持整数与小数、自定义范围、不重复生成模式，最多批量输出 1000 条。颜色生成器支持 HEX/RGB/HSL 格式及自动转换，最多批量 100 条。UUID 生成器创建符合 RFC 4122 的 v1/v4/v5/v7 UUID。每个工具均独立维护生成历史记录，界面支持中文和英语。",
    },
  },
  {
    id: "timeis",
    url: "https://timeis.huable.xyz",
    logo: "/images/timeis/logo.png",
    tags: ["datetime", "timestamp", "world clock", "lunar calendar", "timezone"],
    name: {
      en: "Timeis",
      zh: "Timeis",
    },
    description: {
      en: "Online datetime utility — current time, world clock, year progress, date calculator, lunar calendar, and Unix timestamp converter.",
      zh: "在线日期时间工具 — 当前时间、世界时钟、年度进度、日期计算器、农历转换和 Unix 时间戳转换。",
    },
    features: {
      en: [
        "Current time in multiple formats: Locale, ISO 8601, RFC 3339, UTC, Date Only, Time Only",
        "Current Unix timestamp with one-click copy",
        "World clock — New York, London, Dubai, Tokyo (auto-updates every second)",
        "Year progress bar with day-of-year and week number",
        "Date calculator — difference between two dates; add/subtract years/months/weeks/days",
        "Lunar calendar — Gregorian to Chinese lunar with GanZhi year, solar terms, and festivals",
        "Timestamp converter — Unix ↔ local/UTC datetime; code reference for multiple languages",
        "Available in Chinese and English",
      ],
      zh: [
        "当前时间多格式展示：本地化格式、ISO 8601、RFC 3339、UTC、仅日期、仅时间",
        "当前 Unix 时间戳（一键复制）",
        "世界时钟 — 纽约、伦敦、迪拜、东京（每秒自动更新）",
        "年度进度条（含年内第几天和第几周）",
        "日期计算器 — 两日期差值计算；日期加减年/月/周/日",
        "农历转换 — 公历转中国农历，显示干支年、节气和节日",
        "时间戳转换 — Unix ↔ 本地/UTC 日期时间；多语言编程代码参考",
        "支持中文和英语",
      ],
    },
    detail: {
      en: "Timeis is an online datetime utility that consolidates several commonly needed time-related features into one app. The current time display shows the date and time in six selectable formats (locale, ISO 8601, RFC 3339, UTC, date-only, time-only) alongside a live Unix timestamp. The world clock shows the current time in New York, London, Dubai, and Tokyo, updating every second. The year progress section shows a visual progress bar, the day of the year, and the current week number. The date calculator computes the difference between two dates or adds and subtracts durations (years, months, weeks, days) from a base date. The lunar calendar module converts any Gregorian date to the Chinese lunar calendar, including the GanZhi year name, solar terms, and traditional festivals. The timestamp converter handles bidirectional conversion between Unix timestamps and both local and UTC datetime, and provides copy-ready code snippets for generating timestamps in popular programming languages.",
      zh: "Timeis 是一款在线日期时间工具，将多个常用时间相关功能集于一身。当前时间展示区以六种格式（本地化、ISO 8601、RFC 3339、UTC、仅日期、仅时间）显示当前日期时间，并实时展示 Unix 时间戳。世界时钟展示纽约、伦敦、迪拜、东京的当前时间，每秒自动更新。年度进度区以进度条形式展示当年进度，并显示年内第几天和当前第几周。日期计算器支持计算两个日期之间的差値，或从某个基准日期加减年/月/周/日。农历模块将任意公历日期转换为中国农历，包含干支纪年、节气和节日。时间戳转换支持 Unix 时间戳与本地/UTC 日期时间的双向转换，并提供多种编程语言的代码示例。",
    },
  },
  {
    id: "wejson",
    url: "https://wejson.huable.xyz",
    logo: "/images/wejson/logo.png",
    tags: ["JSON", "formatter", "validator", "JSONPath", "YAML", "XML"],
    name: {
      en: "WeJSON",
      zh: "WeJSON",
    },
    description: {
      en: "Online JSON/JSON5 processing tool — format, minify, sort, JSONPath queries, JSON Schema validation, and export to YAML/XML.",
      zh: "在线 JSON/JSON5 处理工具 — 格式化、压缩、排序、JSONPath 查询、JSON Schema 校验，以及导出 YAML/XML。",
    },
    features: {
      en: [
        "JSON and JSON5 dual-mode input with single toggle",
        "Monaco Editor dual-pane (input + read-only preview)",
        "Format / Minify / Sort keys (ascending or descending)",
        "Syntax error highlighting with inline error markers",
        "Drag-and-drop JSON file upload",
        "Copy formatted or minified JSON; download as .json",
        "Export to YAML (.yaml) or XML (.xml) with custom root tag",
        "JSONPath query with full jsonpath-plus syntax",
        "JSON Schema validation (Draft-07) with auto-inference",
        "History — up to 10 recent entries, each restorable with one click or individually deletable",
        "Chinese and English interface",
      ],
      zh: [
        "JSON/JSON5 双模式输入，单选框切换",
        "Monaco Editor 双栏编辑器（输入 + 只读预览）",
        "格式化 / 压缩 / Key 升降序排序",
        "语法错误高亮标注，错误行内联标记",
        "支持拖拽上传 JSON 文件",
        "复制格式化/压缩 JSON；下载为 .json 文件",
        "导出 YAML（.yaml）或 XML（.xml，自定义根标签）",
        "完整 JSONPath 语法查询（jsonpath-plus）",
        "JSON Schema 校验（Draft-07），支持自动推断生成 Schema",
        "历史记录最多保存 10 条，一键恢复或逐条删除",
        "中文和英语界面",
      ],
    },
    detail: {
      en: "WeJSON is an online JSON and JSON5 processing tool with a Monaco Editor-based interface. It provides a dual-pane editing interface where the left pane accepts JSON or JSON5 input and the right pane shows a formatted, read-only preview. You can format (pretty-print), minify, or sort keys in ascending or descending order. Syntax errors are highlighted inline within the editor. Files can be loaded by dragging and dropping a .json file onto the editor. The output can be copied as formatted or minified JSON, downloaded as a .json file, or exported to YAML or XML (with a configurable root element name). The JSONPath query panel lets you run queries using the full jsonpath-plus syntax, with results displayed in real time. The JSON Schema validation panel supports Draft-07 schemas entered manually or auto-inferred from the current JSON, showing each validation error with its path and reason. A built-in history stores up to 10 past entries, each of which can be restored with a click or deleted individually. The app is available in Chinese and English.",
      zh: "WeJSON 是一款基于 Monaco Editor 的在线 JSON/JSON5 处理工具。提供双栏编辑界面，左侧接受 JSON/JSON5 输入，右侧实时展示格式化只读预览。支持格式化（美化输出）、压缩（Minify）、Key 升降序排序，语法错误在编辑器内联高亮标注。支持拖拽上传 .json 文件。输出可复制为格式化或压缩 JSON，下载为 .json 文件，或导出为 YAML（.yaml）/XML（.xml，自定义根标签名）。JSONPath 查询面板支持完整的 jsonpath-plus 语法，结果实时展示。JSON Schema 校验支持 Draft-07，可手动输入或一键从当前 JSON 自动推断生成 Schema，显示每条校验错误的路径和原因。内置历史记录最多保存 10 条，支持逐条恢复或删除。支持中文和英语。",
    },
  },
];
