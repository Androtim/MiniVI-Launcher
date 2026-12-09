// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isValidElement, type ReactElement } from "react";

const STORAGE_KEY = "minixs-launcher.locale";

/** Import a fresh copy of the module so locale detection runs again. */
async function loadI18n() {
  vi.resetModules();
  return import("./index");
}

function setNavigatorLanguage(lang: string) {
  vi.spyOn(window.navigator, "language", "get").mockReturnValue(lang);
}

beforeEach(() => {
  window.localStorage.clear();
  setNavigatorLanguage("en-US");
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("locale detection", () => {
  it("defaults to English on a non-Portuguese system", async () => {
    const { getLocale } = await loadI18n();
    expect(getLocale()).toBe("en");
    expect(document.documentElement.lang).toBe("en");
  });

  it("picks pt-BR when the system language is Portuguese", async () => {
    setNavigatorLanguage("pt-BR");
    const { getLocale } = await loadI18n();
    expect(getLocale()).toBe("pt-BR");
  });

  it("also maps other Portuguese variants (pt-PT) to pt-BR", async () => {
    setNavigatorLanguage("pt-PT");
    const { getLocale } = await loadI18n();
    expect(getLocale()).toBe("pt-BR");
  });

  it("prefers the saved choice over the system language", async () => {
    setNavigatorLanguage("pt-BR");
    window.localStorage.setItem(STORAGE_KEY, "en");
    const { getLocale } = await loadI18n();
    expect(getLocale()).toBe("en");
  });

  it("ignores an invalid saved value", async () => {
    window.localStorage.setItem(STORAGE_KEY, "klingon");
    const { getLocale } = await loadI18n();
    expect(getLocale()).toBe("en");
  });
});

describe("setLocale", () => {
  it("persists the choice, updates <html lang> and notifies subscribers", async () => {
    const { setLocale, getLocale, intlLocale } = await loadI18n();
    setLocale("pt-BR");
    expect(getLocale()).toBe("pt-BR");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("pt-BR");
    expect(document.documentElement.lang).toBe("pt-BR");
    expect(intlLocale()).toBe("pt-BR");

    setLocale("en");
    expect(intlLocale()).toBe("en-US");
  });

  it("survives a localStorage that throws", async () => {
    const { setLocale, getLocale } = await loadI18n();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    expect(() => setLocale("pt-BR")).not.toThrow();
    expect(getLocale()).toBe("pt-BR");
  });
});

describe("t", () => {
  it("returns the English key unchanged in English", async () => {
    const { t } = await loadI18n();
    expect(t("Play")).toBe("Play");
  });

  it("translates known keys in pt-BR", async () => {
    const { t, setLocale } = await loadI18n();
    setLocale("pt-BR");
    expect(t("Play")).toBe("Jogar");
    expect(t("Settings")).toBe("Configurações");
  });

  it("falls back to English for keys without a translation", async () => {
    const { t, setLocale } = await loadI18n();
    setLocale("pt-BR");
    expect(t("A string nobody translated")).toBe("A string nobody translated");
  });

  it("interpolates placeholders in both languages", async () => {
    const { t, setLocale } = await loadI18n();
    expect(t("Download MiniXS {tag}", { tag: "v2.1.0" })).toBe("Download MiniXS v2.1.0");
    setLocale("pt-BR");
    expect(t("Download MiniXS {tag}", { tag: "v2.1.0" })).toBe("Baixar MiniXS v2.1.0");
    expect(t("{count} builds on disk", { count: 3 })).toBe("3 builds no disco");
  });

  it("leaves unknown placeholders intact", async () => {
    const { t } = await loadI18n();
    expect(t("Hello {name}, {missing}", { name: "Ana" })).toBe("Hello Ana, {missing}");
  });
});

describe("tn", () => {
  it("splices React nodes into the translated sentence", async () => {
    const { tn, setLocale } = await loadI18n();
    setLocale("pt-BR");
    const bold = { type: "strong", props: { children: "nv-profile --mb 2048" } };
    const parts = tn(
      "Click once to apply {cmd} via Admin UAC so NVIDIA raises its shader heap from 512 MB to 2048 MB.",
      { cmd: bold as unknown as ReactElement }
    );
    expect(parts[0]).toBe("Clique uma vez para aplicar ");
    const node = parts[1] as ReactElement<{ children: unknown }>;
    expect(isValidElement(node)).toBe(true);
    expect(node.props.children).toBe(bold);
    expect(String(parts[2])).toMatch(/^ via UAC de administrador/);
  });

  it("keeps the placeholder text when no node is given", async () => {
    const { tn } = await loadI18n();
    const parts = tn("A {x} B", {});
    const node = parts[1] as ReactElement<{ children: unknown }>;
    expect(node.props.children).toBe("{x}");
  });
});

describe("tk", () => {
  it("is an identity marker", async () => {
    const { tk } = await loadI18n();
    expect(tk("Bug / Crash")).toBe("Bug / Crash");
  });
});
