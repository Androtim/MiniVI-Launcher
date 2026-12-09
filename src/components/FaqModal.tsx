import { useState } from "react";
import { ExternalLink, HelpCircle, X } from "lucide-react";
import { t, tn } from "../i18n";

type FaqTab = "basics" | "fixes";

interface FaqModalProps {
  onOpenExternalUrl: (url: string) => void;
  onClose: () => void;
}

const PLAYABILITY_URL = "https://playability.minixs.dev";

const mono = (text: string) => <span className="mono">{text}</span>;

export function FaqModal({ onOpenExternalUrl, onClose }: FaqModalProps) {
  const [tab, setTab] = useState<FaqTab>("basics");

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="faq-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog whats-new-modal" style={{ maxWidth: 620 }}>
        <div className="modal-header-row">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <HelpCircle size={17} strokeWidth={1.75} style={{ color: "var(--accent)" }} />
            <h2 id="faq-modal-title" className="modal-title" style={{ margin: 0 }}>
              {t("FAQ & Common Fixes")}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            title={t("Close")}
            aria-label={t("Close FAQ")}
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>

        <div className="whats-new-tabs" role="tablist" aria-label={t("FAQ sections")}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "basics"}
            className={`whats-new-tab ${tab === "basics" ? "active" : ""}`}
            onClick={() => setTab("basics")}
          >
            <span>{t("Performance & Settings")}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "fixes"}
            className={`whats-new-tab ${tab === "fixes" ? "active" : ""}`}
            onClick={() => setTab("fixes")}
          >
            <span>{t("Common Fixes & Mods")}</span>
          </button>
        </div>

        {tab === "basics" ? (
          <div className="whats-new-body" style={{ maxHeight: "58vh", overflowY: "auto" }}>
            <div className="whats-new-meta-row">
              <span className="whats-new-ver mono">{t("MiniXS v2.1+ Quick Guide")}</span>
              <button
                type="button"
                className="whats-new-ext-link"
                onClick={() => onOpenExternalUrl(PLAYABILITY_URL)}
              >
                <span>playability.minixs.dev</span>
                <ExternalLink size={12} strokeWidth={1.75} />
              </button>
            </div>

            <ul className="whats-new-list">
              <li>
                <strong>{t("First-launch shaders & cache location:")}</strong>{" "}
                {tn(
                  "MiniXS v2.0+ compiles and caches GPU pipelines automatically on demand into {cache} (with {manifest} under {blobs}). Brief hitches for the first 2–3 minutes on a new build are normal; subsequent launches start in seconds.",
                  {
                    cache: mono("%LOCALAPPDATA%\\larp\\cache"),
                    manifest: mono("warm-manifest-v1.bin"),
                    blobs: mono("pipelines\\blobs-*"),
                  }
                )}
              </li>
              <li>
                <strong>{t("8 GB vs 12+ GB VRAM & Stream Budget:")}</strong>{" "}
                {tn(
                  "Always keep {streamBudget} on {auto} on MiniXS v2.1+. MiniXS uses its built-in DXGI Smart Memory governor to scale texture streaming cleanly — hardcoding {mb} can cause blurry textures while VRAM is still free. 6–8 GB GPUs run cleanest on {seriesS} / 1080p with RT Off; 12+ GB GPUs handle {seriesX} 1440p/Native + HW RT.",
                  {
                    streamBudget: <strong>{t("Stream Budget")}</strong>,
                    auto: <strong>{t("Auto")}</strong>,
                    mb: mono("2000 MB"),
                    seriesS: <strong>Series S</strong>,
                    seriesX: <strong>Series X</strong>,
                  }
                )}
              </li>
              <li>
                <strong>{t("RT On vs RT Off & Frame Generation:")}</strong>{" "}
                {tn(
                  "Hardware RT ({hwrt}) adds ~1–1.5 GB VRAM overhead. NVIDIA DLSS / DLSS Frame Generation requires installing the {dlssSdk} on the Setup tab (RTX 40/50 for DLSS FG; RTX 20/30 automatically fall back to {fgAuto} / FSR 3). AMD {rdna4} and RDNA 2/3 GPUs can use {fsr} upscaling & Frame Generation (avoid combining 720p with FSR).",
                  {
                    hwrt: mono("LARP_HW_RT=1"),
                    dlssSdk: <strong>{t("NVIDIA DLSS & Frame Gen SDK")}</strong>,
                    fgAuto: mono("--fg-type auto"),
                    rdna4: <strong>RX 9000 (RDNA 4)</strong>,
                    fsr: <strong>FSR 3.1</strong>,
                  }
                )}
              </li>
            </ul>
          </div>
        ) : (
          <div className="whats-new-body" style={{ maxHeight: "58vh", overflowY: "auto" }}>
            <div className="whats-new-meta-row">
              <span className="whats-new-ver mono">{t("Troubleshooting & Community")}</span>
              <button
                type="button"
                className="whats-new-ext-link"
                onClick={() => onOpenExternalUrl(PLAYABILITY_URL)}
              >
                <span>{t("Check GPU Playability %")}</span>
                <ExternalLink size={12} strokeWidth={1.75} />
              </button>
            </div>

            <ul className="whats-new-list">
              <li>
                <strong>{tn("Stray {dll} next to MiniXS.exe:", { dll: mono("d3d12.dll") })}</strong>{" "}
                {tn(
                  "If launching fails immediately or reports an Agility SDK error, remove any stray {d3d12} / {core} left manually beside {exe} and click {repair} on the Setup tab.",
                  {
                    d3d12: mono("d3d12.dll"),
                    core: mono("D3D12Core.dll"),
                    exe: mono("MiniXS.exe"),
                    repair: <strong>{t("Install / Repair D3D12 Agility SDK")}</strong>,
                  }
                )}
              </li>
              <li>
                <strong>{t("“cannot write logs” error:")}</strong>{" "}
                {tn(
                  "Make sure Windows Controlled Folder Access / antivirus isn't blocking {larpLogs} or {victoryLogs}, and avoid placing the launcher inside protected {programFiles} folders.",
                  {
                    larpLogs: mono("%LOCALAPPDATA%\\larp\\logs"),
                    victoryLogs: mono("%LOCALAPPDATA%\\victory\\logs"),
                    programFiles: mono("Program Files"),
                  }
                )}
              </li>
              <li>
                <strong>{t("NVIDIA 0x887A0005 / driver cache issues:")}</strong>{" "}
                {tn(
                  "Update to NVIDIA {driver} (or latest Game Ready driver), apply the {heapFix} on Setup, and if crashes persist after a driver update, clear {dxcache}.",
                  {
                    driver: <strong>621.47+</strong>,
                    heapFix: <strong>{t("Shader Heap Fix (Admin)")}</strong>,
                    dxcache: mono("%LOCALAPPDATA%\\NVIDIA\\DXCache"),
                  }
                )}
              </li>
              <li>
                <strong>
                  {tn("Mods ({dll} / {asi}) & Tester Hub:", {
                    dll: mono(".dll"),
                    asi: mono(".asi"),
                  })}
                </strong>{" "}
                {tn(
                  "MiniXS v2.1+ loads native {dll} and {asi} mods from the top-level {modsTab} tab (automatically bypassed via {noMods} during PortWatch Lab runs). Approved testers automatically claim their {key} key inside {qa}.",
                  {
                    dll: mono(".dll"),
                    asi: mono(".asi"),
                    modsTab: <strong>{t("Mods")}</strong>,
                    noMods: mono("LARP_NO_MODS=1"),
                    key: mono("mxs_t_..."),
                    qa: <strong>{t("QA & Feedback")}</strong>,
                  }
                )}
              </li>
            </ul>
          </div>
        )}

        <div className="modal-actions-row">
          <button
            type="button"
            className="btn"
            onClick={() => onOpenExternalUrl(PLAYABILITY_URL)}
          >
            <ExternalLink size={13} />
            <span>{t("Open playability.minixs.dev")}</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {t("Got it")}
          </button>
        </div>
      </div>
    </div>
  );
}
