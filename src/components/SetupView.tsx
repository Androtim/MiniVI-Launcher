import { AlertTriangle, X } from "lucide-react";

import { PreloadProgressBar } from "./PreloadProgressBar";
import { t, tn } from "../i18n";
import type {
  CheckStatus,
  HardwareInfo,
  LauncherConfig,
  PreflightReport,
  PreloadProgressPayload,
  ProcessLogLine,
  ProcessStatusPayload,
} from "../types/launcher";

interface SetupViewProps {
  hardware: HardwareInfo;
  config: LauncherConfig;
  preflight: PreflightReport;
  processStatus: ProcessStatusPayload;
  preloadProgress: PreloadProgressPayload | null;
  sessionLogs: ProcessLogLine[];
  gameFolderError: string | null;
  onDismissGameFolderError: () => void;
  onPickTitleDir: () => void;
  onPickTitleExe: () => void;
  onRefreshPreflight: () => void;
  onRunHelper: (action: string) => void;
  onSkipWarmup: () => void;
  onStopProcess: () => void;
}

function statusDotClass(status: CheckStatus): string {
  switch (status) {
    case "ok":
      return "ok";
    case "warning":
      return "warn";
    case "missing":
    case "corrupt":
      return "err";
    default:
      return "";
  }
}

function helperLabel(action: string, status: CheckStatus, summary?: string): string {
  const reinstall = t("Reinstall");
  const repair = t("Repair");
  switch (action) {
    case "preload":
      return t("Warm Shaders (~4 min)");
    case "get-dlss":
      return status === "ok" ? reinstall : status === "corrupt" ? repair : t("Install DLSS");
    case "get-fsr":
      return status === "ok" ? reinstall : status === "corrupt" ? repair : t("Install FSR 3");
    case "get-d3d12":
      if (status === "ok") return reinstall;
      if (status === "corrupt") return repair;
      if (status === "warning" || summary?.includes("1.620+")) return t("Update (1.620+)");
      return t("Install D3D12");
    case "get-mfg":
      return t("Install MFG");
    case "nv-profile":
      return status === "ok" ? t("Re-apply (Admin)") : t("Shader Heap Fix (Admin)");
    case "nv-profile-remove":
      return t("Revert");
    default:
      return action;
  }
}

export function SetupView({
  hardware,
  config,
  preflight,
  processStatus,
  preloadProgress,
  sessionLogs,
  gameFolderError,
  onDismissGameFolderError,
  onPickTitleDir,
  onPickTitleExe,
  onRefreshPreflight,
  onRunHelper,
  onSkipWarmup,
  onStopProcess,
}: SetupViewProps) {
  const isBusy =
    processStatus.phase === "running" ||
    processStatus.phase === "preloading" ||
    processStatus.phase === "helper_running";

  const recentLogs = sessionLogs.slice(-30);
  const titleDirItem = preflight.items.find((i) => i.id === "title_dir");
  const titleDirCorrupt = titleDirItem?.status === "corrupt";

  return (
    <div className="view-pad">
      <div className="view-head">
        <div>
          <h1 className="view-title">{t("Setup & Preflight")}</h1>
          <p className="view-sub">
            {t("Verify your game folder read-only and install optional runtime components.")}
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {isBusy && (
            <button type="button" className="btn" onClick={onStopProcess}>
              {t("Stop Task")}
            </button>
          )}
          <button type="button" className="btn" onClick={onRefreshPreflight}>
            {t("Recheck")}
          </button>
        </div>
      </div>

      {/* Game Folder / Executable */}
      <section className="section-block">
        <div className="section-heading">
          <span>{t("Game Folder")}</span>
          <span
            style={{
              color: preflight.title_dir_valid
                ? "var(--ok)"
                : titleDirCorrupt
                ? "var(--err)"
                : "var(--warn)",
            }}
          >
            {preflight.title_dir_valid
              ? t("Verified")
              : titleDirCorrupt
              ? t("Invalid folder layout")
              : t("Not selected")}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            readOnly
            className="input mono"
            style={{ flex: 1 }}
            value={config.title_exe ?? config.title_dir ?? t("No game folder or executable selected")}
          />
          <button type="button" className="btn btn-primary" onClick={onPickTitleDir}>
            {t("Browse Game Folder...")}
          </button>
          <button
            type="button"
            className="btn"
            onClick={onPickTitleExe}
            title={t("Select your Xbox/GDK game .exe directly (NOT MiniXS.exe or MiniVI.exe)")}
          >
            {t("Pick Game .exe...")}
          </button>
        </div>
        <span className="flat-row-sub">
          {tn(
            "Select the root folder containing your Xbox/GDK game files (with {config} and its intact {data} subfolder) — NOT {exe} or this launcher. MiniXS builds are downloaded and managed automatically on the Play screen.",
            {
              config: <span className="mono">MicrosoftGame.config</span>,
              data: <span className="mono">data\</span>,
              exe: <span className="mono">MiniXS.exe</span>,
            }
          )}
        </span>
        {titleDirCorrupt && titleDirItem && (
          <div className="game-folder-error" role="alert">
            <AlertTriangle size={15} strokeWidth={1.75} />
            <span style={{ flex: 1 }}>
              <strong>{titleDirItem.summary}:</strong> {titleDirItem.detail}
            </span>
          </div>
        )}
        {gameFolderError && (
          <div className="game-folder-error" role="alert">
            <AlertTriangle size={15} strokeWidth={1.75} />
            <span style={{ flex: 1 }}>{gameFolderError}</span>
            <button
              type="button"
              className="icon-btn"
              onClick={onDismissGameFolderError}
              title={t("Dismiss error")}
              aria-label={t("Dismiss error")}
            >
              <X size={13} strokeWidth={1.75} />
            </button>
          </div>
        )}
      </section>

      {/* Runtime Dependencies Table */}
      <section className="section-block">
        <div className="section-heading">
          <span>{t("Runtime Dependencies & Cache")}</span>
          <span className="mono" style={{ fontWeight: 400 }}>
            %LOCALAPPDATA%\victory
          </span>
        </div>

        <div className="flat-list">
          {preflight.items.map((item) => (
            <div key={item.id} className="flat-row" style={{ padding: "11px 2px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10, minWidth: 0 }}>
                <span
                  className={`dot ${statusDotClass(item.status)}`}
                  style={{ marginTop: 6 }}
                />
                <div className="flat-row-main">
                  <span className="flat-row-title">{item.label}</span>
                  <span className="flat-row-sub" style={{ color: "var(--text-primary)" }}>
                    {item.summary}
                  </span>
                  <span className="flat-row-sub">{item.detail}</span>
                </div>
              </div>

              {item.helper_action && (
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
                  <button
                    type="button"
                    className={
                      item.status === "warning" ||
                      item.status === "corrupt" ||
                      item.status === "missing"
                        ? "btn btn-primary"
                        : "btn"
                    }
                    disabled={
                      isBusy ||
                      !preflight.build_valid ||
                      (item.helper_action === "preload" && !preflight.title_dir_valid)
                    }
                    onClick={() => onRunHelper(item.helper_action!)}
                  >
                    {helperLabel(item.helper_action, item.status, item.summary)}
                  </button>
                  {item.helper_action === "nv-profile" && (
                    <button
                      type="button"
                      className="btn"
                      disabled={isBusy || !preflight.build_valid}
                      title={t("Revert NVIDIA Shader Heap profile via Administrator UAC (nv-profile --remove)")}
                      onClick={() => onRunHelper("nv-profile-remove")}
                    >
                      {t("Revert")}
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          {hardware.gpu.older_rtx && (
            <div className="flat-row" style={{ padding: "11px 2px" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <span className="dot" style={{ marginTop: 6 }} />
                <div className="flat-row-main">
                  <span className="flat-row-title">{t("MFG Unlocker (Optional, RTX 20 / 30)")}</span>
                  <span className="flat-row-sub">
                    {t("Third-party mod unlocking DLSS Frame Gen on RTX 20/30 cards. Toggle via F1 in-game.")}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn"
                disabled={isBusy || !preflight.build_valid}
                onClick={() => onRunHelper("get-mfg")}
              >
                {t("Install MFG")}
              </button>
            </div>
          )}
        </div>

        <div className="notice-strip" style={{ marginTop: 10 }}>
          <span>
            <strong>{t("First launch tip:")}</strong>{" "}
            {t("The very first launch compiles GPU pipelines once (~5–15 min); every launch after that starts in ~25 seconds.")}
          </span>
        </div>

        {preflight.mod_proxy_dlls.length > 0 && (
          <div className="notice-strip" style={{ marginTop: 8 }}>
            <span>
              {t("Proxy DLLs beside build:")}{" "}
              <span className="mono">{preflight.mod_proxy_dlls.join(", ")}</span>
            </span>
          </div>
        )}
      </section>

      {/* Live Shader Preload Progress Bar */}
      {preloadProgress?.active && (
        <section className="section-block">
          <PreloadProgressBar
            progress={preloadProgress}
            onStop={onStopProcess}
            onSkip={onSkipWarmup}
          />
        </section>
      )}

      {/* Inline Output Drawer when running helpers/preload */}
      {(isBusy || recentLogs.length > 0) && (
        <section className="section-block">
          <div className="section-heading">
            <span>{t("Task Output")}</span>
            <span className="mono" style={{ fontWeight: 400 }}>
              {processStatus.message}
            </span>
          </div>
          <div
            className="console-canvas"
            style={{ height: 170, borderRadius: 5, border: "1px solid var(--border)" }}
          >
            {recentLogs.map((l, i) => (
              <div key={i} className={`console-line ${l.stream}`}>
                <span className="console-num">{i + 1}</span>
                <span>
                  <span className="console-ts">{l.timestamp}</span>
                  {l.text}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
