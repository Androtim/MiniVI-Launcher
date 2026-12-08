import { zhCN } from "./zh-CN.ts";

export type Locale = "en" | "zh-CN";

// Runtime status messages from the native backend use the same English source text.
const statusPatterns: [RegExp, string][] = [
  [/^(\d+) online$/, "$1 人在线"],
  [/^(\d+) active$/, "$1 个已启用"],
  [/^(\d+) recorded$/, "$1 条记录"],
  [/^Live Session \((\d+) lines\)$/, "实时会话（$1 行）"],
  [/^Only (\d+) frames \(< 300\)$/, "仅 $1 帧（不足 300 帧）"],
  [/^Only (\d+) frames captured — PortWatch requires ≥ 300 frames \/ 1\+ min$/, "仅采集 $1 帧，PortWatch 要求至少 300 帧且时长超过 1 分钟"],
  [/^Exited with error \((.*)\)$/, "异常退出（$1）"],
  [/^Modified (.*) · (\d+) files?$/, "修改于 $1 · $2 个文件"],
  [/^Installed \((.*)\)$/, "已安装（$1）"],
  [/^Active build is ready \((.*)\)$/, "当前版本已就绪（$1）"],
  [/^Found (.*) \+ subfolder layout \(read-only verified\)$/, "已找到 $1 及子目录结构（只读验证通过）"],
  [/^([\d.]+) GB available \(commit limit ([\d.]+) GB\)$/, "可用 $1 GB（提交上限 $2 GB）"],
  [/^Applied \((.*) MB NVIDIA profile for (.*)\)$/, "已应用（$2 的 NVIDIA 配置，$1 MB）"],
  [/^(\d+)m ago$/, "$1 分钟前"],
  [/^(\d+)h ago$/, "$1 小时前"],
  [/^(\d+)d ago$/, "$1 天前"],
  [/^FG (.*)$/, "帧生成 $1"],
  [/^(\d+) MB budget$/, "$1 MB 预算"],
];

export function translateText(text: string, locale: Locale, ...values: unknown[]): string {
  const key = text.replace(/\s+/g, " ").trim();
  let translated = locale === "zh-CN" && Object.hasOwn(zhCN, key) ? zhCN[key] : undefined;
  if (locale === "zh-CN" && translated === undefined) {
    const pattern = statusPatterns.find(([pattern]) => pattern.test(key));
    if (pattern) translated = key.replace(pattern[0], pattern[1]);
  }
  const template = translated === undefined
    ? text
    : (text.match(/^\s*/)?.[0] ?? "") + translated + (text.match(/\s*$/)?.[0] ?? "");
  return template.replace(/\{(\d+)\}/g, (placeholder, index: string) =>
    Number(index) < values.length ? String(values[Number(index)] ?? "") : placeholder
  );
}

export function resolveLocale(saved: string | null, languages: readonly string[]): Locale {
  if (saved === "en" || saved === "zh-CN") return saved;
  return languages[0]?.toLowerCase().startsWith("zh") ? "zh-CN" : "en";
}
