// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setLocale, t, tn, useLocale } from "./index";
import { LOCALES } from "./index";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe() {
  const locale = useLocale();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <h1>{t("Settings")}</h1>
      <p>
        {tn("No MiniXS build installed yet — click {download} to install automatically, or pick a {local}.", {
          download: <strong>{t("Download MiniXS {tag}", { tag: "v2.1.0" })}</strong>,
          local: <strong>{t("Local Exe")}</strong>,
        })}
      </p>
    </div>
  );
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  setLocale("en");
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("useLocale", () => {
  it("re-renders translated text when the language changes", () => {
    act(() => root.render(<Probe />));
    expect(container.querySelector("h1")?.textContent).toBe("Settings");
    expect(container.querySelector("p")?.textContent).toBe(
      "No MiniXS build installed yet — click Download MiniXS v2.1.0 to install automatically, or pick a Local Exe."
    );

    act(() => setLocale("pt-BR"));
    expect(container.querySelector("[data-testid=locale]")?.textContent).toBe("pt-BR");
    expect(container.querySelector("h1")?.textContent).toBe("Configurações");
    expect(container.querySelector("p")?.textContent).toBe(
      "Nenhuma build do MiniXS instalada ainda — clique em Baixar MiniXS v2.1.0 para instalar automaticamente ou escolha um Exe local."
    );
    expect(container.querySelectorAll("p strong")).toHaveLength(2);

    act(() => setLocale("en"));
    expect(container.querySelector("h1")?.textContent).toBe("Settings");
  });

  it("offers English and Portuguese in the language picker", () => {
    expect(LOCALES.map((l) => l.id)).toEqual(["en", "pt-BR"]);
  });
});
