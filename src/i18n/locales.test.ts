/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import ptBR from "./locales/pt-BR";

/**
 * Keeps the pt-BR dictionary in sync with the code:
 * every t("...") / tn("...") / tk("...") literal in src/ must have a
 * translation, every translation must still be used, and {placeholders}
 * must match so interpolation never silently drops a value.
 */

const sources = import.meta.glob<string>(["/src/**/*.{ts,tsx}", "!/src/i18n/**"], {
  query: "?raw",
  import: "default",
  eager: true,
});

const dictionaryFiles = import.meta.glob<Record<string, string>>(
  ["./locales/pt-BR/*.ts", "!./locales/pt-BR/index.ts"],
  { import: "default", eager: true }
);

const CALL_RE = /\bt[nk]?\(\s*("(?:[^"\\]|\\.)*")/g;

function collectUsedKeys(): Map<string, Set<string>> {
  const used = new Map<string, Set<string>>();
  for (const [file, text] of Object.entries(sources)) {
    for (const m of text.matchAll(CALL_RE)) {
      const key = JSON.parse(m[1]) as string;
      if (!used.has(key)) used.set(key, new Set());
      used.get(key)!.add(file);
    }
  }
  return used;
}

const placeholders = (s: string) =>
  [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const used = collectUsedKeys();

describe("pt-BR dictionary", () => {
  it("finds translatable strings in the source", () => {
    expect(used.size).toBeGreaterThan(1000);
  });

  it("translates every string used in the UI", () => {
    const missing = [...used.entries()]
      .filter(([key]) => !(key in ptBR))
      .map(([key, files]) => `${key}  (${[...files].join(", ")})`);
    expect(missing).toEqual([]);
  });

  it("has no leftover translations for strings that were removed", () => {
    const unused = Object.keys(ptBR).filter((key) => !used.has(key));
    expect(unused).toEqual([]);
  });

  it("keeps the same {placeholders} as the English key", () => {
    const mismatched = Object.entries(ptBR)
      .filter(([key, value]) => placeholders(key).join() !== placeholders(value).join())
      .map(([key, value]) => `${key}  ->  ${value}`);
    expect(mismatched).toEqual([]);
  });

  it("has no empty translations", () => {
    const empty = Object.entries(ptBR)
      .filter(([, value]) => value.trim() === "")
      .map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it("does not translate the same key differently in two files", () => {
    const seen = new Map<string, { file: string; value: string }>();
    const conflicts: string[] = [];
    for (const [file, dict] of Object.entries(dictionaryFiles)) {
      for (const [key, value] of Object.entries(dict)) {
        const prev = seen.get(key);
        if (prev && prev.value !== value) {
          conflicts.push(`${key}: ${prev.file} vs ${file}`);
        }
        seen.set(key, { file, value });
      }
    }
    expect(conflicts).toEqual([]);
  });

  it("registers every dictionary file in pt-BR/index.ts", () => {
    const merged = Object.assign({}, ...Object.values(dictionaryFiles));
    expect(Object.keys(ptBR).length).toBe(Object.keys(merged).length);
  });
});
