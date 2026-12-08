import assert from "node:assert/strict";
import test from "node:test";
import { resolveLocale, translateText } from "./translate.ts";
import { zhCN } from "./zh-CN.ts";

test("selects a saved locale before the system language", () => {
  assert.equal(resolveLocale("en", ["zh-CN"]), "en");
  assert.equal(resolveLocale("zh-CN", ["en-US"]), "zh-CN");
  assert.equal(resolveLocale(null, ["zh-CN", "en-US"]), "zh-CN");
  assert.equal(resolveLocale("invalid", ["en-US"]), "en");
  assert.equal(resolveLocale(null, []), "en");
});

test("preserves English, whitespace, unknown messages, and arbitrary input", () => {
  assert.equal(translateText(" Play ", "en"), " Play ");
  assert.equal(translateText(" Play ", "zh-CN"), " 开始游戏 ");
  for (const text of ["user mod.dll", "<USER>\\MiniXS.exe", "__proto__", "constructor"]) {
    assert.equal(translateText(text, "zh-CN"), text);
  }
});

test("interpolates values without translating paths or reinterpreting their braces", () => {
  assert.equal(translateText("Copy {0}", "zh-CN", "C:\\Mods\\{1}.dll"), "复制 C:\\Mods\\{1}.dll");
  assert.equal(translateText("Download {0}", "en", "v2.1.0"), "Download v2.1.0");
  assert.equal(translateText("Download {0}", "zh-CN", "v2.1.0"), "下载 v2.1.0");
  assert.equal(translateText("Copy {0}", "en"), "Copy {0}");
});

test("translates backend status while preserving the diagnostic value", () => {
  assert.equal(translateText("Exited with error (0xc0000005)", "zh-CN"), "异常退出（0xc0000005）");
  assert.equal(translateText("Found game.exe + subfolder layout (read-only verified)", "zh-CN"), "已找到 game.exe 及子目录结构（只读验证通过）");
});

test("all translations preserve the source interpolation placeholders", () => {
  const placeholders = (text: string) => [...text.matchAll(/\{\d+\}/g)].map(match => match[0]).sort();
  for (const [source, translated] of Object.entries(zhCN)) {
    assert.ok(translated.trim().length > 0, source);
    assert.deepEqual(placeholders(translated), placeholders(source), source);
  }
});
