import { useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpCircle,
  Camera,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  FlaskConical,
  FolderOpen,
  Info,
  Play,
  Sparkles,
  Square,
  Trash2,
  X,
} from "lucide-react";

import { PreloadProgressBar } from "./PreloadProgressBar";
import { t, tn } from "../i18n";
import {
  extractReleaseSummaryLine,
  filterVisibleMiniViReleases,
  findNewerStableMiniViRelease,
  pickRecommendedStableRelease,
} from "../utils/updates";
import type {
  BuildToolchainStatus,
  HardwareInfo,
  LabRunReadyEvent,
  LauncherAdvisories,
  LauncherConfig,
  LauncherUpdateInfo,
  LauncherUpdateProgress,
  MiniViReleaseInfo,
  ModsState,
  NavTab,
  PreflightReport,
  PreloadProgressPayload,
  PresentMonRecordingState,
  PresentMonStatus,
  ProcessStatusPayload,
  SourceBuildProgress,
  SourceCommitInfo,
} from "../types/launcher";

interface PlayViewProps {
  hardware: HardwareInfo;
  config: LauncherConfig;
  preflight: PreflightReport;
  toolchain: BuildToolchainStatus;
  processStatus: ProcessStatusPayload;
  preloadProgress: PreloadProgressPayload | null;
  releases: MiniViReleaseInfo[];
  releasesLoading: boolean;
  releasesError: string | null;
  commits: SourceCommitInfo[];
  commitsLoading: boolean;
  commitsError: string | null;
  buildProgress: SourceBuildProgress | null;
  advisories: LauncherAdvisories | null;
  launcherVersion: string;
  launcherUpdate: LauncherUpdateInfo | null;
  launcherUpdateProgress: LauncherUpdateProgress | null;
  installingReleaseTag: string | null;
  onInstallSelfUpdate: () => void;
  onLaunchPlay: () => void;
  onSkipWarmup: () => void;
  onStopProcess: () => void;
  onCaptureScreenshot: () => void;
  capturingScreenshot: boolean;
  onSelectBuild: (buildId: string) => void;
  onSelectProfile: (profileId: string) => void;
  onAddLocalBuild: () => void;
  onRemoveBuild: (buildId: string) => void;
  onFetchReleases: () => void;
  onInstallRelease: (release: MiniViReleaseInfo) => void;
  onFetchCommits: () => void;
  onBuildFromSource: (profile: "release" | "diag") => void;
  onRefreshToolchain: () => void;
  onOpenExternalUrl: (url: string) => void;
  onNavigate: (tab: NavTab) => void;
  presentMonStatus: PresentMonStatus | null;
  presentMonRecording: PresentMonRecordingState;
  togglingPresentMon: boolean;
  onStartPresentMon: () => void;
  onStopPresentMon: () => void;
  onGrantPresentMonEtw: () => void;
  onApplyNvShaderHeap: () => void;
  onApplySafeNvProfile: () => void;
  labRunReady: LabRunReadyEvent | null;
  onOpenLabRunReady: (runId: string) => void;
  onDismissLabRunReady: () => void;
  hasUnreadWhatsNew: boolean;
  onOpenWhatsNew: (tab?: "launcher" | "minivi") => void;
  onDismissColdLaunchNotice: (version: string) => void;
  isVerifiedTester: boolean;
  onApplyForTester: () => void;
  onSetHidePrereleaseWarning?: (hide: boolean) => void;
  onAutoTuneForPc?: () => void;
  autoTuning?: boolean;
  onCheckSelfUpdate?: () => void;
  checkingSelfUpdate?: boolean;
  modsState?: ModsState | null;
  modsBusy?: boolean;
  onDisableWinmmProxy?: () => void;
}

const PORTWATCH_LAB_URL = "https://portwatch-vi.xyz/lab/";

const VALID_NAV_TABS: readonly NavTab[] = [
  "play",
  "setup",
  "settings",
  "mods",
  "saves",
  "lab",
  "logs",
  "tester",
];

function resolveNavTab(raw?: string | null): NavTab | null {
  const clean = (raw ?? "").trim().toLowerCase();
  return (VALID_NAV_TABS as readonly string[]).includes(clean)
    ? (clean as NavTab)
    : null;
}

function defaultSecondaryTabLabel(tab: NavTab): string {
  switch (tab) {
    case "lab":
      return t("Open Lab Runs");
    case "settings":
      return t("Open Settings");
    case "mods":
      return t("Open Mods");
    case "saves":
      return t("Open Saves");
    case "setup":
      return t("Open Setup");
    case "logs":
      return t("Open Logs");
    case "tester":
      return t("Open QA & Feedback");
    default:
      return t("Open Play");
  }
}

type BannerSize = "compact" | "normal" | "hero";
type BannerColor = "red" | "amber" | "blue" | "purple" | "emerald";

function resolveBannerColor(
  color?: string | null,
  severity?: string | null,
  fallbackInfo: BannerColor = "purple"
): BannerColor {
  const c = (color ?? "").trim().toLowerCase();
  if (c === "red" || c === "amber" || c === "blue" || c === "purple" || c === "emerald") {
    return c;
  }
  const s = (severity ?? "").trim().toLowerCase();
  if (s === "error") return "red";
  if (s === "warn" || s === "warning") return "amber";
  return fallbackInfo;
}

function resolveBannerSize(
  size?: string | null,
  severity?: string | null,
  fallback: BannerSize = "normal"
): BannerSize {
  const z = (size ?? "").trim().toLowerCase();
  if (z === "compact" || z === "normal" || z === "hero") {
    return z;
  }
  if ((severity ?? "").trim().toLowerCase() === "error") {
    return "hero";
  }
  return fallback;
}

function statusMeta(
  status: ProcessStatusPayload,
  ready: boolean
): { label: string; dot: string } {
  switch (status.phase) {
    case "preloading":
      return { label: t("Preloading shaders"), dot: "busy" };
    case "running":
      return { label: t("Running"), dot: "busy" };
    case "helper_running":
      return { label: status.task_label, dot: "busy" };
    case "exited_with_error":
      return { label: t("Exited with error ({code})", { code: status.exit_code ?? "?" }), dot: "err" };
    default:
      return ready
        ? { label: t("Ready to play"), dot: "ok" }
        : { label: t("Setup incomplete"), dot: "warn" };
  }
}

export function PlayView({
  hardware,
  config,
  preflight,
  toolchain,
  processStatus,
  preloadProgress,
  releases,
  releasesLoading,
  releasesError,
  commits,
  commitsLoading,
  commitsError,
  buildProgress,
  advisories,
  launcherVersion,
  launcherUpdate,
  launcherUpdateProgress,
  installingReleaseTag,
  onInstallSelfUpdate,
  onLaunchPlay,
  onSkipWarmup,
  onStopProcess,
  onCaptureScreenshot,
  capturingScreenshot,
  onSelectBuild,
  onSelectProfile,
  onAddLocalBuild,
  onRemoveBuild,
  onFetchReleases,
  onInstallRelease,
  onFetchCommits,
  onBuildFromSource,
  onRefreshToolchain,
  onOpenExternalUrl,
  onNavigate,
  presentMonStatus,
  presentMonRecording,
  togglingPresentMon,
  onStartPresentMon,
  onStopPresentMon,
  onGrantPresentMonEtw,
  onApplyNvShaderHeap,
  onApplySafeNvProfile,
  labRunReady,
  onOpenLabRunReady,
  onDismissLabRunReady,
  hasUnreadWhatsNew,
  onOpenWhatsNew,
  onDismissColdLaunchNotice,
  isVerifiedTester,
  onApplyForTester: _onApplyForTester,
  onSetHidePrereleaseWarning,
  onAutoTuneForPc,
  autoTuning = false,
  onCheckSelfUpdate,
  checkingSelfUpdate = false,
  modsState = null,
  modsBusy = false,
  onDisableWinmmProxy,
}: PlayViewProps) {
  const [paneMode, setPaneMode] = useState<"releases" | "source">("releases");
  const releasesPaneRef = useRef<HTMLElement | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [buildProfile, setBuildProfile] = useState<"release" | "diag">("release");
  const [showMiniViNotes, setShowMiniViNotes] = useState(false);
  const [showLauncherNotes, setShowLauncherNotes] = useState(false);
  const [preflightExpanded, setPreflightExpanded] = useState(false);
  const [buildsExpanded, setBuildsExpanded] = useState(false);
  const [versionPickerOpen, setVersionPickerOpen] = useState(false);
  const [dismissedV2Notice, setDismissedV2Notice] = useState(false);
  const [dismissedTesterPill, setDismissedTesterPill] = useState(false);
  const [dismissedColdNoticeFor, setDismissedColdNoticeFor] = useState<string | null>(null);
  const [dontShowColdForVersion, setDontShowColdForVersion] = useState(false);
  const [dismissedCommitWarn, setDismissedCommitWarn] = useState(false);
  const [dismissedEtwBanner, setDismissedEtwBanner] = useState(false);
  const [dismissedSafeProfileTip, setDismissedSafeProfileTip] = useState(false);
  const [dismissedNvHeapBanner, setDismissedNvHeapBanner] = useState(false);
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    if (!presentMonRecording.active) return;
    setNowSec(Math.floor(Date.now() / 1000));
    const id = window.setInterval(() => {
      setNowSec(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [presentMonRecording.active]);

  const recordingElapsedLabel = (() => {
    if (!presentMonRecording.active || !presentMonRecording.started_at_unix) return "00:00";
    const secs = Math.max(0, nowSec - presentMonRecording.started_at_unix);
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  })();

  const lowCommitWarning =
    preflight.items.find((i) => i.id === "windows_commit" && i.status === "warning") ?? null;
  const nvShaderHeapWarning =
    preflight.items.find((i) => i.id === "nv_shader_heap" && i.status === "warning") ?? null;

  const isBusy =
    processStatus.phase === "running" ||
    processStatus.phase === "preloading" ||
    processStatus.phase === "helper_running";

  const activeBuild = config.builds.find((b) => b.id === config.active_build_id) ?? null;
  const activeBuildVersion = activeBuild?.version?.trim() || null;
  const showColdLaunchNotice =
    Boolean(activeBuildVersion) &&
    config.last_warmed_minivi_version !== activeBuildVersion &&
    dismissedColdNoticeFor !== activeBuildVersion;

  // Merge live remote advisories (`advisories.json`) with release metadata so broken/recalled
  // builds or SHA-256 hashes can be flagged instantly without shipping a launcher update.
  const allReleasesWithAdvisories = releases.map((r) => {
    const remoteWarning = advisories?.recalled_builds?.[r.tag_name] ?? null;
    if (remoteWarning && !r.warning) {
      return { ...r, warning: remoteWarning };
    }
    return r;
  });

  // General public ONLY sees stable (!prerelease) releases; verified testers see both stable
  // and tester pre-releases while `recommendedRelease` always stays anchored to stable.
  const effectiveReleases = filterVisibleMiniViReleases(
    allReleasesWithAdvisories,
    isVerifiedTester
  );

  useEffect(() => {
    if (selectedTag && !effectiveReleases.some((r) => r.tag_name === selectedTag)) {
      setSelectedTag("");
    }
  }, [selectedTag, effectiveReleases]);

  const recommendedRelease = pickRecommendedStableRelease(effectiveReleases, advisories);
  const activeRelease =
    effectiveReleases.find((r) => r.tag_name === selectedTag) ??
    recommendedRelease ??
    effectiveReleases[0] ??
    null;
  const installedActiveRelease =
    activeBuild != null
      ? allReleasesWithAdvisories.find((r) => r.tag_name === activeBuild.version) ?? null
      : null;

  const activeShaWarning = (() => {
    if (!activeBuild || !advisories) return null;
    const tagMatch = advisories.recalled_builds?.[activeBuild.version];
    if (tagMatch) return tagMatch;
    const shaLower = activeBuild.sha256.toLowerCase();
    for (const [prefix, msg] of Object.entries(advisories.recalled_shas ?? {})) {
      if (prefix && shaLower.startsWith(prefix.toLowerCase())) {
        return msg;
      }
    }
    return null;
  })();

  const isTestPrereleaseTag = (tag?: string | null): boolean =>
    Boolean(tag && /-test\.\d+/i.test(tag));

  const isActiveTestPrerelease =
    activeBuild != null &&
    (isTestPrereleaseTag(activeBuild.version) || Boolean(installedActiveRelease?.prerelease));

  const suppressPrereleaseWarning = isVerifiedTester || Boolean(config.hide_prerelease_warning);
  const activeBuildWarningText = activeShaWarning ?? installedActiveRelease?.warning ?? null;
  const isActiveBuildWarnedOrPrerelease =
    activeBuild != null &&
    !(suppressPrereleaseWarning && isActiveTestPrerelease) &&
    (Boolean(activeBuildWarningText) || Boolean(installedActiveRelease?.prerelease));

  const launcherSelfWarning =
    advisories?.launcher_warnings?.[launcherVersion] ??
    advisories?.launcher_warnings?.[`v${launcherVersion}`] ??
    null;

  const installedRecommendedBuild =
    recommendedRelease != null
      ? config.builds.find((b) => b.version === recommendedRelease.tag_name) ?? null
      : null;

  const miniViUpdateRelease = findNewerStableMiniViRelease(
    effectiveReleases,
    activeBuild,
    advisories
  );
  const installedMiniViUpdateBuild =
    miniViUpdateRelease != null
      ? config.builds.find((b) => b.version === miniViUpdateRelease.tag_name) ?? null
      : null;
  const miniViUpdateSummary = extractReleaseSummaryLine(miniViUpdateRelease?.body);
  const launcherUpdateSummary = extractReleaseSummaryLine(launcherUpdate?.notes);
  const isInstallingMiniViUpdate =
    miniViUpdateRelease != null &&
    (installingReleaseTag === miniViUpdateRelease.tag_name || buildProgress != null);

  const handleDownloadAndSwitchMiniVi = () => {
    if (!miniViUpdateRelease) return;
    setSelectedTag(miniViUpdateRelease.tag_name);
    if (installedMiniViUpdateBuild) {
      onSelectBuild(installedMiniViUpdateBuild.id);
    } else {
      onInstallRelease(miniViUpdateRelease);
    }
  };

  const latestCommit = commits[0] ?? null;
  const st = statusMeta(processStatus, preflight.ready_to_play);

  const handleSwitchToRecommended = () => {
    if (!recommendedRelease) return;
    setSelectedTag(recommendedRelease.tag_name);
    if (installedRecommendedBuild) {
      onSelectBuild(installedRecommendedBuild.id);
    } else {
      onInstallRelease(recommendedRelease);
    }
  };

  const isReleaseInstalled =
    activeRelease != null &&
    config.builds.some((b) => b.version === activeRelease.tag_name && b.source === "github");

  const s = config.launch_settings;
  const isV2Build = Boolean(preflight.is_v2_build);
  const summaryParts = [
    s.console_profile === "series-s"
      ? s.series_s_res === "native"
        ? t("Series S (Native)")
        : `Series S (${s.series_s_res}p)`
      : `Series X (${
          s.resolution === "native"
            ? t("Native")
            : s.resolution === "1080to1440"
            ? "1080p->1440p"
            : s.resolution === "4k"
            ? "4K"
            : "1440p"
        })`,
    s.upscaler === "dlss"
      ? `DLSS ${
          s.dlss_mode === "quality"
            ? t("Quality")
            : s.dlss_mode === "balanced"
            ? t("Balanced")
            : s.dlss_mode === "performance"
            ? t("Performance")
            : s.dlss_mode.toUpperCase()
        }`
      : s.upscaler === "fsr"
      ? "FSR"
      : t("No upscaler"),
    s.frame_gen === "off" ? t("FG Off") : `FG ${s.frame_gen}`,
    s.ray_tracing_mode === "hw"
      ? "HW-RT (DXR 1.1)"
      : !isV2Build && (s.ray_tracing_mode === "sw" || (s.ray_tracing && s.ray_tracing_mode !== "off"))
      ? "SW-RT"
      : t("RT Off"),
    ...(isV2Build && s.hdr ? ["HDR"] : []),
    ...(isV2Build
      ? [s.stream_budget_mb ? t("{mb} MB budget", { mb: s.stream_budget_mb }) : t("Auto budget")]
      : []),
    s.fps_limit >= 1000 ? t("Uncapped") : `${s.fps_limit} FPS`,
    s.mouse_keyboard
      ? t("Keyboard + Mouse")
      : isV2Build
      ? t("Controller (Auto)")
      : t("Controller"),
  ];

  const cleanReleaseNotes = (raw: string): string[] => {
    const out: string[] = [];
    let inFence = false;
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (trimmed.startsWith("```")) {
        inFence = !inFence;
        continue;
      }
      if (inFence || !trimmed) continue;
      if (/^#{1,6}\s*(?:minixs|minivi)\s+v?\d/i.test(trimmed)) continue;
      if (/^recommended gui launcher:/i.test(trimmed.replace(/\*/g, ""))) continue;
      const cleaned = trimmed
        .replace(/^#+\s*/, "")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/__(.+?)__/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .trim();
      if (cleaned) out.push(cleaned);
    }
    return out;
  };

  const preflightIssues = preflight.items.filter(
    (item) =>
      item.status === "missing" ||
      item.status === "corrupt" ||
      item.status === "warning"
  );

  const gpuLacksMeshShaders = hardware.gpu.supports_mesh_shaders === false;
  const compatibleAltGpu = gpuLacksMeshShaders
    ? hardware.all_gpus.find(
        (g) => g.supports_mesh_shaders !== false && g.name !== hardware.gpu.name
      ) ?? null
    : null;

  return (
    <>
      {gpuLacksMeshShaders && (
        <div className="gpu-compat-wrap">
          <section
            className="gpu-compat-banner"
            role="alert"
            aria-label={t("GPU DirectX 12 Mesh Shaders compatibility warning")}
          >
            <div className="gpu-compat-head">
              <AlertTriangle size={20} strokeWidth={2} className="gpu-compat-icon" />
              <div className="gpu-compat-body">
                <div className="gpu-compat-title-row">
                  <span className="gpu-compat-tag mono">
                    {t("GPU WARNING · FEATURE LEVEL 12_2 REQUIRED")}
                  </span>
                  <strong className="gpu-compat-title">
                    {t("{gpu} does not support DirectX 12 Mesh Shaders", { gpu: hardware.gpu.name })}
                  </strong>
                </div>
                <p className="gpu-compat-desc">
                  {tn(
                    "MiniXS currently requires a GPU with {fl} and hardware {mesh} (NVIDIA RTX 20-series+, AMD Radeon RX 6000+ / RDNA 2+, or Intel Arc). Older GPUs such as GTX 9xx/10xx and Radeon RX 400/500/5000 are not currently supported and will fail to render or exit on launch.",
                    {
                      fl: <strong>DirectX 12 Feature Level 12_2</strong>,
                      mesh: <strong>Mesh Shaders</strong>,
                    }
                  )}
                  {compatibleAltGpu && (
                    <>
                      {" "}
                      {tn("A compatible GPU ({gpu}) was also detected — select it in {path}.", {
                        gpu: <strong className="mono">{compatibleAltGpu.name}</strong>,
                        path: <strong>{t("Settings → GPU Adapter")}</strong>,
                      })}
                    </>
                  )}
                </p>
              </div>
              {compatibleAltGpu && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onNavigate("settings")}
                >
                  {t("Switch GPU")}
                </button>
              )}
            </div>
          </section>
        </div>
      )}

      {(miniViUpdateRelease != null || launcherUpdate?.update_available) && (
        <div className="update-banner-stack">
          <section
            className="update-banner"
            aria-label={t("Updates available")}
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <span
                className="mono"
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "var(--accent)",
                }}
              >
                {t("Updates Available")}
              </span>
            </div>

            {miniViUpdateRelease && activeBuild && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="update-banner-row">
                  <div className="update-banner-main">
                    <div className="update-banner-head">
                      <ArrowUpCircle size={16} strokeWidth={1.75} className="update-banner-icon" />
                      <strong className="update-banner-title">
                        {t("MiniXS Engine:")}{" "}
                        <span className="mono">{miniViUpdateRelease.tag_name}</span>{" "}
                        <span className="update-banner-current">
                          {tn("(installed: {version})", { version: <span className="mono">{activeBuild.version}</span> })}
                        </span>
                      </strong>
                    </div>
                    <div className="update-banner-sub">
                      <span>
                        {miniViUpdateSummary ??
                          t("Latest stable MiniXS release verified via SHA-256.")}
                      </span>
                      {miniViUpdateRelease.body?.trim() && (
                        <button
                          type="button"
                          className="update-banner-link"
                          onClick={() => setShowMiniViNotes((v) => !v)}
                        >
                          {showMiniViNotes ? (
                            <ChevronDown size={13} strokeWidth={1.75} />
                          ) : (
                            <ChevronRight size={13} strokeWidth={1.75} />
                          )}
                          <span>{showMiniViNotes ? t("Hide notes") : t("Release notes")}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="update-banner-link"
                        onClick={() => onOpenWhatsNew("minivi")}
                      >
                        <Sparkles size={12} strokeWidth={1.75} />
                        <span>{t("What's New")}</span>
                      </button>
                      {miniViUpdateRelease.html_url && (
                        <button
                          type="button"
                          className="update-banner-link"
                          onClick={() => onOpenExternalUrl(miniViUpdateRelease.html_url)}
                        >
                          <ExternalLink size={12} strokeWidth={1.75} />
                          <span>GitHub</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="update-banner-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={isBusy || isInstallingMiniViUpdate}
                      onClick={handleDownloadAndSwitchMiniVi}
                      title={
                        installedMiniViUpdateBuild
                          ? t("Switch active build to {tag}", { tag: miniViUpdateRelease.tag_name })
                          : t("Download {tag}, verify SHA-256, and select it", { tag: miniViUpdateRelease.tag_name })
                      }
                    >
                      <Download size={14} strokeWidth={1.75} />
                      <span>
                        {isInstallingMiniViUpdate
                          ? buildProgress?.message || t("Downloading & verifying...")
                          : installedMiniViUpdateBuild
                          ? t("Switch to {tag}", { tag: miniViUpdateRelease.tag_name })
                          : t("Download & Switch")}
                      </span>
                    </button>
                  </div>
                </div>

                {showMiniViNotes && miniViUpdateRelease.body?.trim() && (
                  <pre className="update-banner-notes mono">{miniViUpdateRelease.body.trim()}</pre>
                )}
              </div>
            )}

            {miniViUpdateRelease && activeBuild && launcherUpdate?.update_available && (
              <div style={{ height: 1, background: "var(--border)" }} />
            )}

            {launcherUpdate?.update_available && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="update-banner-row">
                  <div className="update-banner-main">
                    <div className="update-banner-head">
                      <Download size={16} strokeWidth={1.75} className="update-banner-icon" />
                      <strong className="update-banner-title">
                        MiniXS Launcher:{" "}
                        <span className="mono">v{launcherUpdate.latest_version}</span>{" "}
                        <span className="update-banner-current">
                          {tn("(installed: {version})", { version: <span className="mono">v{launcherVersion}</span> })}
                        </span>
                      </strong>
                    </div>
                    <div className="update-banner-sub">
                      <span>
                        {launcherUpdateSummary ??
                          t("Includes the latest launcher fixes, telemetry, and compatibility updates.")}
                      </span>
                      {launcherUpdate.notes?.trim() && (
                        <button
                          type="button"
                          className="update-banner-link"
                          onClick={() => setShowLauncherNotes((v) => !v)}
                        >
                          {showLauncherNotes ? (
                            <ChevronDown size={13} strokeWidth={1.75} />
                          ) : (
                            <ChevronRight size={13} strokeWidth={1.75} />
                          )}
                          <span>{showLauncherNotes ? t("Hide notes") : t("Release notes")}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        className="update-banner-link"
                        onClick={() => onOpenWhatsNew("launcher")}
                      >
                        <Sparkles size={12} strokeWidth={1.75} />
                        <span>{t("What's New")}</span>
                      </button>
                      {launcherUpdate.release_url && (
                        <button
                          type="button"
                          className="update-banner-link"
                          onClick={() => onOpenExternalUrl(launcherUpdate.release_url)}
                        >
                          <ExternalLink size={12} strokeWidth={1.75} />
                          <span>GitHub</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="update-banner-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={
                        launcherUpdateProgress != null ||
                        (launcherUpdate.can_auto_update && isBusy)
                      }
                      onClick={onInstallSelfUpdate}
                      title={
                        launcherUpdate.can_auto_update && isBusy
                          ? t("Close the running game before updating the launcher (otherwise active session logs/telemetry won't be captured).")
                          : launcherUpdate.can_auto_update
                          ? t("Download, verify SHA-256, and restart into v{version}", { version: launcherUpdate.latest_version })
                          : t("Open release page for v{version}", { version: launcherUpdate.latest_version })
                      }
                    >
                      <Download size={14} strokeWidth={1.75} />
                      <span>
                        {launcherUpdateProgress
                          ? launcherUpdateProgress.message
                          : launcherUpdate.can_auto_update
                          ? t("Update & Restart")
                          : t("Open v{version}", { version: launcherUpdate.latest_version })}
                      </span>
                    </button>
                  </div>
                </div>

                {launcherUpdate.can_auto_update && isBusy && (
                  <div className="update-banner-running-note" role="status">
                    <AlertTriangle size={13} strokeWidth={1.75} />
                    <span>
                      {t("Close the running game before updating the launcher (otherwise active session logs/telemetry won't be captured).")}
                    </span>
                  </div>
                )}

                {showLauncherNotes && launcherUpdate.notes?.trim() && (
                  <pre className="update-banner-notes mono">{launcherUpdate.notes.trim()}</pre>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      {labRunReady && (
        <div className="lab-ready-wrap">
          <section className="lab-ready-banner" role="status" aria-label={t("PortWatch Lab run ready")}>
            <div className="lab-ready-main">
              <FlaskConical size={16} strokeWidth={1.9} className="lab-ready-icon" />
              <div>
                <strong className="lab-ready-title">
                  {t("PortWatch Lab run recorded — ready to submit!")}
                </strong>
                <div className="lab-ready-sub mono">
                  {labRunReady.minivi_version}
                  {" · "}
                  {labRunReady.preset === "portwatch-rt" ? t("RT On") : t("RT Off")}
                  {labRunReady.avg_fps != null
                    ? ` · ${t("{fps} FPS avg", { fps: labRunReady.avg_fps.toFixed(1) })}`
                    : ""}
                  {` · ${t("{mins}m recorded", { mins: Math.max(1, Math.round(labRunReady.duration_secs / 60)) })}`}
                  {labRunReady.presentmon_ready ? ` · ${t("PresentMon CSV Ready")}` : ""}
                </div>
              </div>
            </div>
            <div className="lab-ready-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onOpenLabRunReady(labRunReady.run_id)}
              >
                {t("Open Lab Runs")}
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={onDismissLabRunReady}
                title={t("Dismiss")}
                aria-label={t("Dismiss Lab run ready banner")}
              >
                <X size={14} />
              </button>
            </div>
          </section>
        </div>
      )}

      {lowCommitWarning && !dismissedCommitWarn && (
        <div className="commit-warn-wrap">
          <section className="commit-warn-banner" role="status" aria-label={t("Windows virtual memory warning")}>
            <AlertTriangle size={15} strokeWidth={1.85} className="commit-warn-icon" />
            <div className="commit-warn-body">
              <strong>{lowCommitWarning.label}:</strong> {lowCommitWarning.detail}
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => onNavigate("setup")}
              style={{ flexShrink: 0 }}
            >
              {t("View Setup")}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDismissedCommitWarn(true)}
              title={t("Dismiss warning")}
              aria-label={t("Dismiss virtual memory warning")}
            >
              <X size={13} />
            </button>
          </section>
        </div>
      )}

      {/* Top Hero Banner — remotely overridable via advisories.json (`placement: "top"`, `size`, `color`) */}
      {!dismissedV2Notice && (() => {
        const remoteTop =
          advisories?.global_banner?.placement === "top" &&
          (advisories.global_banner.title?.trim() || advisories.global_banner.message?.trim())
            ? advisories.global_banner
            : null;

        const bannerColor: BannerColor = remoteTop
          ? resolveBannerColor(remoteTop.color, remoteTop.severity, "purple")
          : "purple";
        const bannerSize: BannerSize = remoteTop
          ? resolveBannerSize(remoteTop.size, remoteTop.severity, "normal")
          : "normal";
        const isAlertVisual = bannerColor === "red" || bannerColor === "amber";

        const heroBadge =
          remoteTop?.badge?.trim() ||
          (remoteTop
            ? bannerColor === "red"
              ? t("MINIXS · CRITICAL ADVISORY")
              : t("MINIXS · ANNOUNCEMENT")
            : t("PORTWATCH LAB · HELP BENCHMARK MINIXS"));
        const heroHeadline = remoteTop
          ? remoteTop.title?.trim() || remoteTop.message.trim()
          : t("MiniXS v2.0.0 is live! Help us climb the PortWatch leaderboard.");
        const heroSubtitle = remoteTop
          ? remoteTop.title?.trim()
            ? remoteTop.message?.trim() || null
            : null
          : t("Run a 1+ minute Lab Run and submit your results for MiniXS on PortWatch Lab so players can see real FPS, RAM & VRAM numbers on your GPU.");

        const rawCtaUrl = remoteTop ? remoteTop.cta_url?.trim() || "" : PORTWATCH_LAB_URL;
        const heroCtaUrl =
          rawCtaUrl.startsWith("https://") || rawCtaUrl.startsWith("http://") ? rawCtaUrl : null;
        const heroCtaLabel = remoteTop
          ? remoteTop.cta_label?.trim() || (heroCtaUrl ? t("Learn More") : null)
          : t("Open PortWatch Lab");

        const heroSecondaryTab: NavTab | null = remoteTop
          ? resolveNavTab(remoteTop.secondary_tab)
          : "lab";
        const heroSecondaryLabel = heroSecondaryTab
          ? (remoteTop?.secondary_label?.trim() || defaultSecondaryTabLabel(heroSecondaryTab))
          : null;

        const badgeIcon = isAlertVisual ? (
          <AlertTriangle size={bannerSize === "hero" ? 14 : 13} strokeWidth={2.2} />
        ) : remoteTop ? (
          <Sparkles size={13} strokeWidth={2.1} />
        ) : (
          <FlaskConical size={13} strokeWidth={2.1} />
        );

        const actionsEl = (heroCtaUrl || heroSecondaryTab) && (
          <div className="v2-hero-actions">
            {heroCtaUrl && heroCtaLabel && (
              <button
                type="button"
                className="btn btn-primary v2-hero-cta-primary"
                onClick={() => onOpenExternalUrl(heroCtaUrl)}
              >
                <ExternalLink size={bannerSize === "compact" ? 12 : 14} strokeWidth={2} />
                <span>{heroCtaLabel}</span>
              </button>
            )}
            {heroSecondaryTab && heroSecondaryLabel && (
              <button
                type="button"
                className="btn v2-hero-cta-secondary"
                onClick={() => onNavigate(heroSecondaryTab)}
              >
                <FlaskConical size={bannerSize === "compact" ? 12 : 13} strokeWidth={1.9} />
                <span>{heroSecondaryLabel}</span>
              </button>
            )}
          </div>
        );

        return (
          <div className="v2-dev-notice-wrap">
            <section
              className={`v2-hero-card banner-color-${bannerColor} banner-size-${bannerSize}`}
              role={bannerColor === "red" ? "alert" : "region"}
              aria-label={heroHeadline}
            >
              <button
                type="button"
                className="icon-btn v2-hero-dismiss"
                onClick={() => setDismissedV2Notice(true)}
                title={t("Dismiss banner")}
                aria-label={t("Dismiss top hero banner")}
              >
                <X size={bannerSize === "compact" ? 13 : 15} />
              </button>
              <div className="v2-hero-body">
                {bannerSize === "compact" ? (
                  <>
                    <div className="v2-hero-compact-copy">
                      <span className="v2-hero-badge mono">
                        {badgeIcon}
                        <span>{heroBadge}</span>
                      </span>
                      <strong className="v2-hero-headline">{heroHeadline}</strong>
                      {heroSubtitle && <span className="v2-hero-subtitle">{heroSubtitle}</span>}
                    </div>
                    {actionsEl}
                  </>
                ) : (
                  <>
                    <span className="v2-hero-badge mono">
                      {badgeIcon}
                      <span>{heroBadge}</span>
                    </span>
                    <h2
                      className="v2-hero-headline"
                      style={
                        bannerSize === "hero" && isAlertVisual
                          ? { display: "inline-flex", alignItems: "center", gap: 9 }
                          : undefined
                      }
                    >
                      {bannerSize === "hero" && isAlertVisual && (
                        <AlertTriangle
                          size={22}
                          strokeWidth={2.3}
                          style={{
                            color: bannerColor === "red" ? "#f87171" : "#fbbf24",
                            flexShrink: 0,
                          }}
                        />
                      )}
                      <span>{heroHeadline}</span>
                    </h2>
                    {heroSubtitle && <p className="v2-hero-subtitle">{heroSubtitle}</p>}
                    {actionsEl}
                  </>
                )}
              </div>
            </section>
          </div>
        );
      })()}

      {/* Editorial Full-Bleed Launcher Cover */}
      <section className="play-cover">
        <svg
          className="cover-art"
          viewBox="0 0 1200 320"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="1200" height="320" fill="var(--cover-base)" />
          <polygon points="0,320 0,210 380,150 760,225 1200,130 1200,320" fill="var(--cover-layer-1)" />
          <polygon points="0,320 0,260 440,215 880,268 1200,195 1200,320" fill="var(--cover-layer-2)" />
          <line x1="0" y1="210" x2="380" y2="150" stroke="var(--cover-stroke)" strokeWidth="1" />
          <line x1="380" y1="150" x2="760" y2="225" stroke="var(--cover-stroke)" strokeWidth="1" />
          <line x1="760" y1="225" x2="1200" y2="130" stroke="var(--cover-stroke)" strokeWidth="1" />
          <path
            d="M930 48 L1012 228 L1042 228 L1124 48 L1085 48 L1027 178 L969 48 Z"
            fill="rgba(255,255,255,0.035)"
          />
        </svg>

        <div className="cover-top">
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="cover-tag">
              <span className={`dot ${st.dot}`} />
              <span>{st.label}</span>
            </span>
            {suppressPrereleaseWarning && isActiveTestPrerelease && !dismissedTesterPill && (
              <span className="lab-badge accent" style={{ gap: 5 }}>
                <span>{t("Tester Preview Build")}</span>
                <button
                  type="button"
                  onClick={() => setDismissedTesterPill(true)}
                  title={t("Dismiss pill")}
                  aria-label={t("Dismiss Tester Preview Build pill")}
                  style={{
                    background: "none",
                    border: "none",
                    color: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    opacity: 0.8,
                  }}
                >
                  <X size={10} />
                </button>
              </span>
            )}
          </div>
          <button
            type="button"
            className="whats-new-top-btn"
            onClick={() => onOpenWhatsNew()}
            title={t("Plain-English highlights for the Launcher and latest MiniXS build")}
          >
            <Sparkles size={12} strokeWidth={1.75} />
            <span>{t("What's New")}</span>
            {hasUnreadWhatsNew && <span className="whats-new-dot" aria-label={t("Unread updates")} />}
          </button>
        </div>

        <div className="cover-hero">
          <div>
            <h1 className="cover-title">MiniXS</h1>
            <div className="cover-meta">
              <span>{summaryParts.join("  ·  ")}</span>
              <span className="cover-meta-sep">|</span>
              <button
                type="button"
                className="btn-ghost"
                style={{
                  border: "none",
                  background: "none",
                  color: "#93c5fd",
                  cursor: "pointer",
                  padding: 0,
                  fontSize: 12.5,
                }}
                onClick={() => onNavigate("settings")}
              >
                {t("Configure")}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Docked Launch Bar */}
      <section className="launch-dock">
        <div className="launch-dock-controls">
          {isBusy ? (
            <>
              <button type="button" className="play-cta stop" onClick={onStopProcess}>
                <Square size={14} fill="currentColor" />
                <span>{t("Stop")}</span>
              </button>
              {processStatus.phase === "running" && (
                <>
                  <button
                    type="button"
                    className="btn"
                    disabled={capturingScreenshot}
                    onClick={onCaptureScreenshot}
                    title={t("Capture full-resolution PNG screenshot of MiniXS (or press F12 in-game)")}
                  >
                    <Camera size={13} />
                    <span>{capturingScreenshot ? t("Saving...") : t("F12 Shot")}</span>
                  </button>
                  {presentMonRecording.active ? (
                    <button
                      type="button"
                      className="btn pm-rec-btn active"
                      disabled={togglingPresentMon}
                      onClick={onStopPresentMon}
                      title={t("Stop PresentMon capture and save the untouched CSV (or press F9 in-game)")}
                    >
                      <span className="pm-rec-dot" aria-hidden="true" />
                      <span className="mono">
                        {togglingPresentMon
                          ? t("Stopping...")
                          : t("Recording · {time} (Stop F9)", { time: recordingElapsedLabel })}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn pm-rec-btn"
                      disabled={togglingPresentMon}
                      onClick={onStartPresentMon}
                      title={t("Start clean in-world PresentMon CSV capture (or press F9 once in-world)")}
                    >
                      <Activity size={13} />
                      <span>
                        {togglingPresentMon ? t("Starting...") : t("Start PresentMon (F9)")}
                      </span>
                    </button>
                  )}
                </>
              )}
            </>
          ) : !activeBuild ? (
            <button
              type="button"
              className="play-cta"
              disabled={Boolean(installingReleaseTag) || buildProgress != null}
              onClick={() => {
                const target = recommendedRelease ?? effectiveReleases[0] ?? null;
                if (target?.exe_asset) {
                  onInstallRelease(target);
                } else {
                  onFetchReleases();
                }
              }}
              title={t("Download and install the latest official MiniXS build from GitHub")}
            >
              <Download size={15} strokeWidth={2.1} />
              <span>
                {installingReleaseTag
                  ? t("Downloading {tag}...", { tag: installingReleaseTag })
                  : recommendedRelease
                  ? t("Download MiniXS {tag}", { tag: recommendedRelease.tag_name })
                  : releasesLoading
                  ? t("Checking MiniXS Releases...")
                  : t("Download MiniXS {tag}", { tag: "v2.1.0" })}
              </span>
            </button>
          ) : (
            <button
              type="button"
              className="play-cta"
              disabled={!preflight.ready_to_play}
              onClick={onLaunchPlay}
            >
              <Play size={15} fill="currentColor" />
              <span>{t("Play")}</span>
            </button>
          )}

          <select
            aria-label={t("Active build")}
            className="select mono"
            style={{ minWidth: 190 }}
            value={config.active_build_id ?? ""}
            onChange={(e) => {
              if (e.target.value === "__download_another__") {
                setPaneMode("releases");
                setVersionPickerOpen(true);
                window.requestAnimationFrame(() => {
                  releasesPaneRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                });
                return;
              }
              if (e.target.value) {
                onSelectBuild(e.target.value);
              }
            }}
            disabled={isBusy}
            title={
              isBusy
                ? t("Stop the running game or task before switching MiniXS builds")
                : t("Switch installed MiniXS build or choose '+ Download another build...'")
            }
          >
            {config.builds.length === 0 ? (
              <option value="">{t("No build selected")}</option>
            ) : (
              config.builds.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.source === "github" ? b.version : b.name}
                </option>
              ))
            )}
            <option value="__download_another__">{t("+ Download another build...")}</option>
          </select>

          <select
            aria-label={t("Launch profile")}
            className="select"
            style={{ minWidth: 175 }}
            value={config.active_profile_id}
            onChange={(e) => onSelectProfile(e.target.value)}
            disabled={isBusy}
          >
            {config.profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          {onAutoTuneForPc && (
            <button
              type="button"
              className={!config.auto_settings_applied ? "btn" : "btn btn-ghost"}
              style={
                !config.auto_settings_applied
                  ? { borderColor: "var(--accent)", color: "var(--text)" }
                  : undefined
              }
              onClick={onAutoTuneForPc}
              disabled={isBusy || autoTuning}
              title={t("Automatically tune resolution, RT, DXGI Auto Stream Budget, and Frame Generation backend for {gpu} ({vram} / {ram} RAM)", {
                gpu: hardware.gpu.name,
                vram: hardware.gpu.vram_gb_label,
                ram: hardware.system_ram_gb_label,
              })}
            >
              <Sparkles size={13} />
              <span>{autoTuning ? t("Tuning...") : t("Auto-Tune for My PC")}</span>
            </button>
          )}

          <button
            type="button"
            className="btn btn-ghost"
            onClick={onAddLocalBuild}
            disabled={isBusy}
            title={t("Select a local MiniXS.exe or MiniVI.exe (or legacy victory.exe)")}
          >
            <FolderOpen size={13} />
            <span>{t("Local Exe")}</span>
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          {!isBusy && !activeBuild && (
            <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
              {tn("No MiniXS build installed yet — click {download} to install automatically, or pick a {local}.", {
                download: (
                  <strong>
                    {t("Download MiniXS {tag}", { tag: recommendedRelease ? recommendedRelease.tag_name : "v2.1.0" })}
                  </strong>
                ),
                local: <strong>{t("Local Exe")}</strong>,
              })}
            </span>
          )}
          {!isBusy && activeBuild && preflight.ready_to_play && (
            <span
              style={{ fontSize: 11.5, color: "var(--text-muted)" }}
              title={t("Shaders compile automatically in the background and stay cached across launches.")}
            >
              {t("Shaders compile in the background on new builds (2–3 min); repeat launches start fast.")}
            </span>
          )}
          {!preflight.ready_to_play && activeBuild && (
            <button type="button" className="btn" onClick={() => onNavigate("setup")}>
              {t("Finish Setup")}
            </button>
          )}
          {processStatus.phase === "exited_with_error" && (
            <button type="button" className="btn" onClick={() => onNavigate("logs")}>
              {t("Inspect Crash Log")}
            </button>
          )}
        </div>
      </section>

      {/* 1-Click NVIDIA Shader Heap Fix (MiniXS.exe) Prompt — prevents 0x887A0005 crashes */}
      {!isBusy && activeBuild && nvShaderHeapWarning && !dismissedNvHeapBanner && (
        <div style={{ padding: "10px 24px 0" }}>
          <div
            className="notice-strip warn"
            role="status"
            aria-label={t("NVIDIA Shader Heap Fix recommended")}
            style={{ justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 8, flex: 1, minWidth: 260 }}>
              <AlertTriangle
                size={15}
                strokeWidth={1.9}
                style={{ color: "var(--warn)", flexShrink: 0, marginTop: 1 }}
              />
              <span style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.45 }}>
                <strong style={{ color: "var(--text-primary)" }}>
                  {t("NVIDIA Shader Heap Fix: {summary}", { summary: nvShaderHeapWarning.summary })}
                </strong>{" "}
                {tn("Click once to apply {cmd} via Admin UAC so NVIDIA raises its shader heap from 512 MB to 2048 MB.", {
                  cmd: <span className="mono">nv-profile --mb 2048</span>,
                })}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
              <button
                type="button"
                className="btn btn-primary"
                style={{ height: 27, padding: "0 11px", fontSize: 11.5 }}
                onClick={onApplyNvShaderHeap}
                title={nvShaderHeapWarning.detail}
              >
                {t("Apply Shader Heap Fix (Admin)")}
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDismissedNvHeapBanner(true)}
                title={t("Dismiss")}
                aria-label={t("Dismiss NVIDIA Shader Heap Fix prompt")}
              >
                <X size={13} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1-Click 8 GB VRAM / 16 GB RAM Safe Profile Prompt & Active Reminder */}
      {!isBusy &&
        config.active_profile_id === "safe-8gb-16gb" && (() => {
          const activeExeName =
            activeBuild?.exe_path.split(/[\\/]/).pop() ?? "MiniXS.exe";
          const isSafeNv1024Applied = Boolean(
            config.nv_shader_heap_applied_exe &&
              config.nv_shader_heap_applied_exe.trim().toLowerCase() ===
                activeExeName.toLowerCase() &&
              config.nv_shader_heap_applied_mb === 1024
          );
          return (
            <div style={{ padding: "10px 24px 0" }}>
              <div
                className="notice-strip"
                role="status"
                style={{ justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, flex: 1, minWidth: 260 }}>
                  <Info size={15} strokeWidth={1.9} style={{ color: "var(--accent)", flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.45 }}>
                    <strong style={{ color: "var(--text-primary)" }}>
                      {t("8 GB VRAM / 16 GB RAM Safe Profile active")}
                    </strong>{" "}
                    {tn("(Series S · {upscaler} · RT Off · {budget}).", {
                      upscaler: hardware.gpu.supports_dlss ? t("DLSS Quality") : t("FSR Quality"),
                      budget: config.launch_settings.stream_budget_mb ? (
                        <span className="mono">
                          --stream-budget {config.launch_settings.stream_budget_mb}
                        </span>
                      ) : (
                        <span>{t("Auto Stream Budget (DXGI Smart Memory)")}</span>
                      ),
                    })}
                    {hardware.gpu.vendor === "nvidia" && !isSafeNv1024Applied && (
                      <>
                        {" "}
                        {tn("Recommended on 16 GB RAM NVIDIA rigs: apply {cmd} once to cap shader heap RAM.", {
                          cmd: <span className="mono">nv-profile --mb 1024</span>,
                        })}
                      </>
                    )}
                  </span>
                </div>
                {hardware.gpu.vendor === "nvidia" && activeBuild && (
                  isSafeNv1024Applied ? (
                    <span className="lab-badge ok" style={{ flexShrink: 0 }}>
                      &#x2713; {t("1024 MB heap applied")}
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ height: 27, padding: "0 11px", fontSize: 11.5, flexShrink: 0 }}
                      onClick={onApplySafeNvProfile}
                      title={t("Runs nv-profile --mb 1024 via UAC Administrator prompt (recommended for 8 GB VRAM + 16 GB RAM NVIDIA PCs)")}
                    >
                      {t("Apply nv-profile --mb 1024 (Admin)")}
                    </button>
                  )
                )}
              </div>
            </div>
          );
        })()}

      {!isBusy &&
        hardware.gpu.vram_tier === "low8_gb" &&
        hardware.system_ram_mb > 0 &&
        hardware.system_ram_mb <= 18432 &&
        config.active_profile_id !== "safe-8gb-16gb" &&
        config.profiles.some((p) => p.id === "safe-8gb-16gb") &&
        !dismissedSafeProfileTip && (
          <div style={{ padding: "10px 24px 0" }}>
            <div
              className="notice-strip"
              role="status"
              style={{ justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, flex: 1, minWidth: 260 }}>
                <Sparkles size={15} strokeWidth={1.9} style={{ color: "var(--accent)", flexShrink: 0, marginTop: 1 }} />
                <span style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.45 }}>
                  <strong style={{ color: "var(--text-primary)" }}>
                    {t("8 GB VRAM + 16 GB RAM rig detected ({vram} / {ram}):", {
                      vram: hardware.gpu.vram_gb_label,
                      ram: hardware.system_ram_gb_label,
                    })}
                  </strong>{" "}
                  {tn("Switch in 1 click to the {profile} profile (Series S, {upscaler}, Auto Stream Budget (DXGI Smart Memory)) for rock-solid memory headroom.", {
                    profile: <strong>{t("8 GB VRAM / 16 GB RAM Safe")}</strong>,
                    upscaler: hardware.gpu.supports_dlss ? t("DLSS Quality") : t("FSR Quality"),
                  })}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ height: 27, padding: "0 11px", fontSize: 11.5 }}
                  onClick={() => onSelectProfile("safe-8gb-16gb")}
                >
                  {t("Apply 8 GB / 16 GB Safe Profile")}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setDismissedSafeProfileTip(true)}
                  title={t("Dismiss")}
                  aria-label={t("Dismiss 8 GB VRAM / 16 GB RAM safe profile suggestion")}
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          </div>
        )}

      {!isBusy &&
        (config.active_profile_id === "portwatch-lab" ||
          config.active_profile_id === "portwatch-lab-rt") && (
          <div style={{ padding: "10px 24px 0", display: "flex", flexDirection: "column", gap: 8 }}>
            <div
              className="notice-strip"
              role="status"
              aria-label={t("PortWatch Lab clean-room isolation")}
              style={{ justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, flex: 1, minWidth: 260 }}>
                <FlaskConical
                  size={15}
                  strokeWidth={1.9}
                  style={{ color: "var(--accent)", flexShrink: 0, marginTop: 1 }}
                />
                <span style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.45 }}>
                  <strong style={{ color: "var(--text-primary)" }}>
                    {t("PortWatch Lab Isolation Active:")}
                  </strong>{" "}
                  {tn("Custom settings & mods are temporarily bypassed for clean Lab reports ({noMods}) and automatically restored when you switch profiles.", {
                    noMods: <span className="mono">LARP_NO_MODS=1</span>,
                  })}
                </span>
              </div>
            </div>

            {modsState?.winmm_proxy_path && (
              <div
                className="notice-strip warn"
                role="alert"
                aria-label={t("winmm.dll proxy blocks PortWatch Lab run")}
                style={{ justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, flex: 1, minWidth: 260 }}>
                  <AlertTriangle
                    size={15}
                    strokeWidth={1.9}
                    style={{ color: "var(--warn)", flexShrink: 0, marginTop: 1 }}
                  />
                  <span style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.45 }}>
                    <strong style={{ color: "var(--text-primary)" }}>
                      {t("winmm.dll proxy detected beside MiniXS.exe:")}
                    </strong>{" "}
                    {tn("Windows loads {winmm} even with {noMods}, so clean PortWatch Lab launches are blocked until it is disabled or moved.", {
                      winmm: <span className="mono">winmm.dll</span>,
                      noMods: <span className="mono">LARP_NO_MODS=1</span>,
                    })}
                  </span>
                </div>
                {onDisableWinmmProxy && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ height: 27, padding: "0 11px", fontSize: 11.5, flexShrink: 0 }}
                    disabled={modsBusy}
                    onClick={onDisableWinmmProxy}
                  >
                    {modsBusy ? t("Disabling...") : t("Disable winmm.dll (Safe Rename)")}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

      {!isBusy &&
        (config.active_profile_id === "portwatch-lab" ||
          config.active_profile_id === "portwatch-lab-rt") &&
        presentMonStatus &&
        !presentMonStatus.etw_ready &&
        !dismissedEtwBanner && (
          <div style={{ padding: "10px 24px 0" }}>
            <div
              className="notice-strip warn"
              role="status"
              aria-label={t("Enable Silent PresentMon Capture")}
              style={{ justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 8,
                  flex: 1,
                  minWidth: 260,
                }}
              >
                <AlertTriangle
                  size={15}
                  strokeWidth={1.9}
                  style={{ color: "var(--warn)", flexShrink: 0, marginTop: 1 }}
                />
                <span style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.45 }}>
                  <strong style={{ color: "var(--text-primary)" }}>
                    {t("Lab Run selected — Silent PresentMon capture isn't enabled yet.")}
                  </strong>{" "}
                  {tn("Click once to add your Windows user to {group} (no Admin needed on future runs), or press {f9} once loaded in-world to record ≥ 300 frames / 1+ min.", {
                    group: <span className="mono">Performance Log Users</span>,
                    f9: <span className="mono">F9</span>,
                  })}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ height: 27, padding: "0 11px", fontSize: 11.5 }}
                  onClick={onGrantPresentMonEtw}
                >
                  {t("Enable Silent PresentMon Capture (one-time)")}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setDismissedEtwBanner(true)}
                  title={t("Dismiss")}
                  aria-label={t("Dismiss silent PresentMon capture prompt")}
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          </div>
        )}

      {processStatus.phase === "running" && (
        <div className="pm-live-strip" role="status">
          {presentMonRecording.active ? (
            <>
              <span className="pm-rec-dot" aria-hidden="true" />
              <span>
                <strong className="mono">{t("Recording PresentMon · {time}", { time: recordingElapsedLabel })}</strong>{" "}
                {tn("— Play 60s+ in-world for a verified CSV. Press {f9} again or close the game to finish.", {
                  f9: <strong className="mono">F9</strong>,
                })}
              </span>
            </>
          ) : (
            <>
              <Activity size={14} strokeWidth={1.75} style={{ color: "var(--accent)", flexShrink: 0 }} />
              <span>
                {tn("Wait until you're loaded into the game world, then press {f9} (or click {start}) to record a clean 60s+ PresentMon CSV. Press {f9} again or close the game to finish.", {
                  f9: <strong className="mono">F9</strong>,
                  start: <strong>{t("Start PresentMon")}</strong>,
                })}
              </span>
            </>
          )}
        </div>
      )}

      {showColdLaunchNotice && activeBuildVersion && (
        <div className="cold-warmup-wrap">
          <section
            className="cold-warmup-banner"
            aria-label={t("New build shader compile notice")}
          >
            <div className="cold-warmup-head">
              <div className="cold-warmup-title-row">
                <Info size={16} strokeWidth={2} className="cold-warmup-icon" />
                <strong className="cold-warmup-title">
                  {t("New build installed — shaders compile in the background for the first 2–3 minutes (brief hitches are normal).")}
                </strong>
                <span className="cold-warmup-ver mono">{activeBuildVersion}</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                title={t("Dismiss notice")}
                aria-label={t("Dismiss shader compile notice")}
                onClick={() => {
                  if (dontShowColdForVersion) {
                    onDismissColdLaunchNotice(activeBuildVersion);
                  } else {
                    setDismissedColdNoticeFor(activeBuildVersion);
                  }
                }}
              >
                <X size={14} />
              </button>
            </div>
            <div className="cold-warmup-footer" style={{ marginTop: 8 }}>
              <label className="cold-warmup-check">
                <input
                  type="checkbox"
                  checked={dontShowColdForVersion}
                  onChange={(e) => setDontShowColdForVersion(e.target.checked)}
                />
                <span>{t("Don't show again for {version}", { version: activeBuildVersion })}</span>
              </label>
              <div className="cold-warmup-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ height: 26, padding: "0 11px", fontSize: 11.5 }}
                  onClick={() => {
                    if (dontShowColdForVersion) {
                      onDismissColdLaunchNotice(activeBuildVersion);
                    } else {
                      setDismissedColdNoticeFor(activeBuildVersion);
                    }
                  }}
                >
                  {t("Got it")}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {advisories?.global_banner?.message && advisories.global_banner.placement !== "top" && (() => {
        const gb = advisories.global_banner;
        const inlineColor = resolveBannerColor(gb.color, gb.severity, "blue");
        const inlineSize = resolveBannerSize(gb.size, gb.severity, "normal");
        const rawUrl = gb.cta_url?.trim() || "";
        const ctaUrl = rawUrl.startsWith("https://") || rawUrl.startsWith("http://") ? rawUrl : null;
        const ctaLabel = gb.cta_label?.trim() || (ctaUrl ? t("Learn More") : null);
        const secTab = resolveNavTab(gb.secondary_tab);
        const secLabel = secTab ? (gb.secondary_label?.trim() || defaultSecondaryTabLabel(secTab)) : null;

        return (
          <div style={{ padding: "10px 24px 0" }}>
            <section
              className={`v2-hero-card banner-color-${inlineColor} banner-size-${inlineSize}`}
              role={inlineColor === "red" ? "alert" : "status"}
            >
              <div className="v2-hero-body" style={{ paddingRight: 0 }}>
                {inlineSize === "compact" ? (
                  <>
                    <div className="v2-hero-compact-copy">
                      {gb.badge?.trim() && <span className="v2-hero-badge mono">{gb.badge.trim()}</span>}
                      {gb.title?.trim() && <strong className="v2-hero-headline">{gb.title.trim()}</strong>}
                      <span className="v2-hero-subtitle">{gb.message}</span>
                    </div>
                    {(ctaUrl || secTab) && (
                      <div className="v2-hero-actions">
                        {ctaUrl && ctaLabel && (
                          <button
                            type="button"
                            className="btn btn-primary v2-hero-cta-primary"
                            onClick={() => onOpenExternalUrl(ctaUrl)}
                          >
                            <ExternalLink size={12} strokeWidth={2} />
                            <span>{ctaLabel}</span>
                          </button>
                        )}
                        {secTab && secLabel && (
                          <button
                            type="button"
                            className="btn v2-hero-cta-secondary"
                            onClick={() => onNavigate(secTab)}
                          >
                            <span>{secLabel}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {gb.badge?.trim() && (
                      <span className="v2-hero-badge mono">
                        {(inlineColor === "red" || inlineColor === "amber") && (
                          <AlertTriangle size={13} strokeWidth={2.2} />
                        )}
                        <span>{gb.badge.trim()}</span>
                      </span>
                    )}
                    {gb.title?.trim() && (
                      <h3
                        className="v2-hero-headline"
                        style={
                          inlineSize === "hero" && (inlineColor === "red" || inlineColor === "amber")
                            ? { display: "inline-flex", alignItems: "center", gap: 8 }
                            : undefined
                        }
                      >
                        {inlineSize === "hero" && (inlineColor === "red" || inlineColor === "amber") && (
                          <AlertTriangle
                            size={20}
                            strokeWidth={2.3}
                            style={{
                              color: inlineColor === "red" ? "#f87171" : "#fbbf24",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <span>{gb.title.trim()}</span>
                      </h3>
                    )}
                    <p className="v2-hero-subtitle">{gb.message}</p>
                    {(ctaUrl || secTab) && (
                      <div className="v2-hero-actions">
                        {ctaUrl && ctaLabel && (
                          <button
                            type="button"
                            className="btn btn-primary v2-hero-cta-primary"
                            onClick={() => onOpenExternalUrl(ctaUrl)}
                          >
                            <ExternalLink size={14} strokeWidth={2} />
                            <span>{ctaLabel}</span>
                          </button>
                        )}
                        {secTab && secLabel && (
                          <button
                            type="button"
                            className="btn v2-hero-cta-secondary"
                            onClick={() => onNavigate(secTab)}
                          >
                            <span>{secLabel}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          </div>
        );
      })()}

      {launcherSelfWarning && (
        <div style={{ padding: "10px 24px 0" }}>
          <div
            className="notice-strip err"
            style={{ justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
              <strong>{t("Launcher Advisory (v{version})", { version: launcherVersion })}</strong>
              <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                {launcherSelfWarning}
              </span>
            </div>
            {launcherUpdate?.update_available && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={
                    launcherUpdateProgress != null ||
                    (launcherUpdate.can_auto_update && isBusy)
                  }
                  onClick={onInstallSelfUpdate}
                  title={
                    launcherUpdate.can_auto_update && isBusy
                      ? t("Close the running game before updating the launcher (otherwise active session logs/telemetry won't be captured).")
                      : undefined
                  }
                >
                  {t("Update to v{version}", { version: launcherUpdate.latest_version })}
                </button>
                {launcherUpdate.can_auto_update && isBusy && (
                  <span style={{ fontSize: 11, color: "var(--warn)" }}>
                    {t("Close the running game before updating the launcher.")}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {isActiveBuildWarnedOrPrerelease && activeBuild && (
        <div style={{ padding: "10px 24px 0" }}>
          <div
            className={`notice-strip ${activeBuildWarningText ? "err" : "warn"}`}
            style={{ justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 2, flex: 1, minWidth: 260 }}>
              <strong>
                {activeBuildWarningText
                  ? t("Warning: Installed build {version} has a recall / hold-off notice", { version: activeBuild.version })
                  : t("Caution: Installed build {version} is marked as a pre-release", { version: activeBuild.version })}
              </strong>
              <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                {activeBuildWarningText ??
                  t("Pre-release builds are not recommended for regular play and may contain regressions.")}
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              {isActiveTestPrerelease && onSetHidePrereleaseWarning && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onSetHidePrereleaseWarning(true)}
                  title={t("Hide prerelease caution banners for -test.N builds (can be re-enabled in Settings)")}
                >
                  {t("Hide for test builds")}
                </button>
              )}
              {recommendedRelease && recommendedRelease.tag_name !== activeBuild.version && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={isBusy || buildProgress != null}
                  onClick={handleSwitchToRecommended}
                >
                  {t("Switch to Recommended ({tag})", { tag: recommendedRelease.tag_name })}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {preloadProgress?.active && (
        <div style={{ padding: "12px 24px 0" }}>
          <PreloadProgressBar
            progress={preloadProgress}
            onStop={onStopProcess}
            onSkip={onSkipWarmup}
          />
        </div>
      )}

      {/* Split Lower Workspace: Releases/Source (Left) + Preflight & Local Builds (Right) */}
      <div className="play-split">
        {/* Left Pane: Unified Updates (MiniXS Builds + Launcher Updater) & Source Builder */}
        <section className="play-pane" ref={releasesPaneRef}>
          <div className="pane-head">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h2 className="pane-title">{t("Updates & Builds")}</h2>
              <div className="seg">
                <button
                  type="button"
                  className={paneMode === "releases" ? "active" : ""}
                  onClick={() => setPaneMode("releases")}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
                >
                  <span>{t("Builds")}</span>
                  {miniViUpdateRelease && paneMode !== "releases" && (
                    <span
                      className="rail-dot-accent"
                      title={t("New release {tag}", { tag: miniViUpdateRelease.tag_name })}
                    />
                  )}
                </button>
                <button
                  type="button"
                  className={paneMode === "source" ? "active" : ""}
                  onClick={() => setPaneMode("source")}
                >
                  {t("Source")}
                </button>
              </div>
            </div>

            {paneMode === "releases" ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onFetchReleases}
                disabled={releasesLoading}
              >
                {releasesLoading ? t("Checking...") : t("Refresh")}
              </button>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <select
                  aria-label={t("Build profile")}
                  className="select"
                  value={buildProfile}
                  onChange={(e) => setBuildProfile(e.target.value as "release" | "diag")}
                  disabled={isBusy}
                >
                  <option value="release">Release</option>
                  <option value="diag">{t("Diagnostics")}</option>
                </select>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!toolchain.ready_to_build || isBusy || buildProgress != null}
                  onClick={() => onBuildFromSource(buildProfile)}
                >
                  {toolchain.source_cloned ? t("Pull & Build") : t("Clone & Build")}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={onFetchCommits}
                  disabled={commitsLoading}
                >
                  {commitsLoading ? "..." : t("Refresh")}
                </button>
              </div>
            )}
          </div>

          {buildProgress && (
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  color: "var(--text-secondary)",
                }}
              >
                <span>{buildProgress.message}</span>
                <span className="mono">{Math.round(buildProgress.percent)}%</span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.min(100, Math.max(0, buildProgress.percent))}%` }}
                />
              </div>
            </div>
          )}

          {paneMode === "releases" ? (
            <>
              {/* Unified Launcher Self-Updater Status Row inside Updates & Builds */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "8px 10px",
                  borderRadius: 6,
                  border: "1px solid var(--border)",
                  background: "var(--bg-control)",
                  fontSize: 12,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong style={{ color: "var(--text-primary)" }}>Launcher</strong>
                  <span className="mono" style={{ color: "var(--text-secondary)" }}>
                    v{launcherVersion}
                  </span>
                  {launcherUpdate?.update_available ? (
                    <span className="lab-badge accent">
                      {t("v{version} available", { version: launcherUpdate.latest_version })}
                    </span>
                  ) : (
                    <span style={{ color: "var(--text-muted)", fontSize: 11.5 }}>{t("Up to date")}</span>
                  )}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {launcherUpdate?.update_available ? (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ height: 24, padding: "0 9px", fontSize: 11 }}
                      disabled={
                        launcherUpdateProgress != null ||
                        (launcherUpdate.can_auto_update && isBusy)
                      }
                      onClick={onInstallSelfUpdate}
                    >
                      {launcherUpdateProgress
                        ? launcherUpdateProgress.message
                        : launcherUpdate.can_auto_update
                        ? t("Update & Restart")
                        : t("Open v{version}", { version: launcherUpdate.latest_version })}
                    </button>
                  ) : onCheckSelfUpdate ? (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ height: 24, padding: "0 8px", fontSize: 11 }}
                      disabled={checkingSelfUpdate}
                      onClick={onCheckSelfUpdate}
                    >
                      {checkingSelfUpdate ? t("Checking...") : t("Check Launcher Update")}
                    </button>
                  ) : null}
                </div>
              </div>

              {releasesError && (
                <div style={{ fontSize: 12, color: "var(--warn)" }}>
                  {t("Could not check GitHub Releases ({error}).", { error: releasesError })}
                </div>
              )}

              {activeRelease ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {(versionPickerOpen || !isReleaseInstalled || activeRelease.tag_name !== activeBuild?.version) ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <select
                        aria-label={t("Release version")}
                        className="select mono"
                        style={{ minWidth: 220 }}
                        value={activeRelease.tag_name}
                        onChange={(e) => setSelectedTag(e.target.value)}
                      >
                        {effectiveReleases.map((r) => {
                          const isRec = recommendedRelease?.tag_name === r.tag_name;
                          const isTesterPre = r.prerelease || isTestPrereleaseTag(r.tag_name);
                          const suffix = isRec
                            ? ` (${t("recommended")})`
                            : isTesterPre
                            ? ` (${t("tester pre-release")})`
                            : r.warning
                            ? ` (${t("warning")})`
                            : "";
                          return (
                            <option key={r.tag_name} value={r.tag_name}>
                              {r.tag_name}
                              {suffix}
                            </option>
                          );
                        })}
                      </select>

                      <button
                        type="button"
                        className={
                          isReleaseInstalled ||
                          activeRelease.prerelease ||
                          activeRelease.warning ||
                          miniViUpdateRelease?.tag_name === activeRelease.tag_name
                            ? "btn"
                            : "btn btn-primary"
                        }
                        disabled={!activeRelease.exe_asset || isBusy || buildProgress != null}
                        onClick={() => onInstallRelease(activeRelease)}
                      >
                        {isReleaseInstalled
                          ? t("Reinstall")
                          : t("Download {tag}", { tag: activeRelease.tag_name })}
                      </button>

                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => onOpenExternalUrl(activeRelease.html_url)}
                      >
                        <ExternalLink size={12} strokeWidth={1.75} />
                        <span>GitHub</span>
                      </button>

                      {versionPickerOpen && isReleaseInstalled && (
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => setVersionPickerOpen(false)}
                        >
                          {t("Done")}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="release-status-row">
                      <div className="release-meta-line mono">
                        <span style={{ color: "var(--ok)" }}>{t("Up to date")}</span>
                        <span>·</span>
                        <span>
                          {activeRelease.exe_asset
                            ? `${(activeRelease.exe_asset.size_bytes / (1024 * 1024)).toFixed(1)} MB`
                            : t("Missing binary")}
                        </span>
                        <span>·</span>
                        <span>
                          {activeRelease.sha256_asset || activeRelease.exe_asset?.sha256_hint
                            ? t("SHA-256 verified")
                            : t("Unverified")}
                        </span>
                        {activeRelease.published_at && (
                          <>
                            <span>·</span>
                            <span>{activeRelease.published_at.slice(0, 10)}</span>
                          </>
                        )}
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => setVersionPickerOpen(true)}
                        >
                          {t("Other versions")}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => onOpenExternalUrl(activeRelease.html_url)}
                        >
                          <ExternalLink size={12} strokeWidth={1.75} />
                          <span>GitHub</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {suppressPrereleaseWarning &&
                  (activeRelease.prerelease || isTestPrereleaseTag(activeRelease.tag_name)) ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <span className="lab-badge accent">{t("Tester Preview Build")}</span>
                      <span style={{ color: "var(--text-muted)", fontSize: 11.5 }}>
                        {t("Early-access test build for verified testers.")}
                      </span>
                    </div>
                  ) : (
                    (activeRelease.warning || activeRelease.prerelease) && (
                      <div
                        className={`notice-strip ${activeRelease.warning ? "err" : "warn"}`}
                        style={{
                          flexDirection: "column",
                          alignItems: "flex-start",
                          gap: 6,
                        }}
                      >
                        <strong>
                          {activeRelease.warning
                            ? t("Hold Off / Warning on {tag}", { tag: activeRelease.tag_name })
                            : t("Pre-release build ({tag})", { tag: activeRelease.tag_name })}
                        </strong>
                        <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                          {activeRelease.warning ??
                            t("This release is marked as a pre-release and is not auto-recommended.")}
                        </span>
                        {recommendedRelease &&
                          recommendedRelease.tag_name !== activeRelease.tag_name && (
                            <button
                              type="button"
                              className="btn btn-primary"
                              style={{ height: 26, padding: "0 10px", fontSize: 11.5 }}
                              disabled={isBusy || buildProgress != null}
                              onClick={handleSwitchToRecommended}
                            >
                              {t("Switch to Recommended ({tag})", { tag: recommendedRelease.tag_name })}
                            </button>
                          )}
                      </div>
                    )
                  )}

                  {(versionPickerOpen || !isReleaseInstalled || activeRelease.tag_name !== activeBuild?.version) && (
                    <div className="release-meta-line mono">
                      <span>
                        {activeRelease.exe_asset
                          ? `${(activeRelease.exe_asset.size_bytes / (1024 * 1024)).toFixed(1)} MB`
                          : t("Missing binary")}
                      </span>
                      <span>·</span>
                      <span>
                        {activeRelease.sha256_asset || activeRelease.exe_asset?.sha256_hint
                          ? t("SHA-256 verified")
                          : t("Unverified")}
                      </span>
                      {activeRelease.published_at && (
                        <>
                          <span>·</span>
                          <span>{activeRelease.published_at.slice(0, 10)}</span>
                        </>
                      )}
                    </div>
                  )}

                  {activeRelease.body && (
                    <div className="release-notes-clean">
                      {cleanReleaseNotes(activeRelease.body).slice(0, 10).map((line, idx) => (
                        <p key={idx} className="release-note-line">
                          {line}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                !releasesLoading &&
                !releasesError && (
                  <div className="flat-list">
                    <div className="flat-row">
                      <div className="flat-row-main">
                        <span className="flat-row-title">
                          {t("No published v* releases yet on Androtim/MiniXS")}
                        </span>
                        <span className="flat-row-sub">
                          {t("Switch to Source to compile MiniXS.exe locally, or pick a local executable above.")}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => setPaneMode("source")}
                      >
                        {t("Build Source")}
                      </button>
                    </div>
                  </div>
                )
              )}
            </>
          ) : (
            <>
              {!toolchain.ready_to_build && (
                <div className="notice-strip warn">
                  <span>
                    {t("Build tools missing ({tools}).", { tools: toolchain.linker_kind === "missing" ? t("C++ linker") : "Git/Rust" })}{" "}
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{
                        border: "none",
                        background: "none",
                        color: "var(--accent)",
                        cursor: "pointer",
                        padding: 0,
                        textDecoration: "underline",
                      }}
                      onClick={() =>
                        onOpenExternalUrl(
                          !toolchain.git_available
                            ? "https://git-scm.com/download/win"
                            : !toolchain.cargo_available
                            ? "https://rustup.rs/"
                            : "https://visualstudio.microsoft.com/visual-cpp-build-tools/"
                        )
                      }
                    >
                      {t("Install prerequisite")}
                    </button>
                  </span>
                  <button type="button" className="btn" onClick={onRefreshToolchain}>
                    {t("Recheck")}
                  </button>
                </div>
              )}

              {commitsError && (
                <div style={{ fontSize: 12, color: "var(--warn)" }}>
                  {t("Could not reach GitHub commits API ({error}).", { error: commitsError })}
                </div>
              )}

              <div className="flat-list">
                {commits.length === 0 && !commitsLoading ? (
                  <div className="flat-row">
                    <span className="flat-row-sub">{t("No recent commits loaded.")}</span>
                  </div>
                ) : (
                  commits.slice(0, 6).map((c) => (
                    <div key={c.sha} className="flat-row">
                      <div
                        className="flat-row-main"
                        style={{ flexDirection: "row", alignItems: "center", gap: 9 }}
                      >
                        <button
                          type="button"
                          className="mono"
                          style={{
                            border: "none",
                            background: "none",
                            color: "var(--accent)",
                            cursor: "pointer",
                            padding: 0,
                            fontSize: 12,
                            flexShrink: 0,
                          }}
                          onClick={() => onOpenExternalUrl(c.html_url)}
                          title={t("Open commit on GitHub")}
                        >
                          {c.short_sha}
                        </button>
                        <span className="flat-row-title">{c.message}</span>
                      </div>
                      <span
                        className="mono"
                        style={{ fontSize: 11.5, color: "var(--text-muted)", flexShrink: 0 }}
                      >
                        {c.date.slice(0, 10)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div
                className="mono"
                style={{
                  fontSize: 11.5,
                  color: "var(--text-muted)",
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>
                  {t("Local toolchain:")} {toolchain.git_available ? "git" : t("no git")} ·{" "}
                  {toolchain.cargo_available ? "cargo" : t("no cargo")} · {toolchain.linker_kind}
                </span>
                {latestCommit && <span>HEAD {latestCommit.short_sha}</span>}
              </div>
            </>
          )}
        </section>

        {/* Right Pane: Compact Environment Summary (Setup & Saved Builds) */}
        <section className="play-pane">
          <div className="play-section-group">
            <div className="pane-head">
              <h2 className="pane-title">{t("Setup")}</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {preflight.ready_to_play && (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setPreflightExpanded((v) => !v)}
                  >
                    {preflightExpanded ? t("Hide") : t("Details")}
                  </button>
                )}
                <button type="button" className="btn btn-ghost" onClick={() => onNavigate("setup")}>
                  {t("Manage")}
                </button>
              </div>
            </div>

            {preflight.ready_to_play && !preflightExpanded ? (
              <div className="preflight-compact-ok">
                <span className="dot ok" />
                <span>{t("All required components ready")}</span>
              </div>
            ) : (
              <div className="flat-list">
                {(preflight.ready_to_play ? preflight.items : preflightIssues).map((item) => {
                  const dot =
                    item.status === "ok"
                      ? "ok"
                      : item.status === "missing" || item.status === "corrupt"
                      ? "err"
                      : item.status === "warning"
                      ? "warn"
                      : "";
                  return (
                    <div key={item.id} className="flat-row">
                      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                        <span className={`dot ${dot}`} />
                        <span className="flat-row-title">{item.label}</span>
                      </div>
                      <span
                        style={{
                          fontSize: 12,
                          color:
                            item.status === "missing" || item.status === "corrupt"
                              ? "var(--err)"
                              : "var(--text-secondary)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.status === "ok"
                          ? t("Ready")
                          : item.status === "optional"
                          ? t("Optional")
                          : item.status === "warning"
                          ? t("Recommended")
                          : item.status === "corrupt"
                          ? t("Corrupt")
                          : t("Missing")}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {!preflight.title_dir_valid && (
              <div className="play-missing-game-note">
                <p>
                  {tn("Select the root folder containing your Xbox/GDK game files (with {config} and intact {data} subfolder) — NOT {exe} or this launcher. MiniXS builds are downloaded and managed automatically on the Play screen.", {
                    config: <span className="mono">MicrosoftGame.config</span>,
                    data: <span className="mono">data\</span>,
                    exe: <span className="mono">MiniXS.exe</span>,
                  })}
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ height: 26, padding: "0 10px", fontSize: 11.5 }}
                  onClick={() => onNavigate("setup")}
                >
                  {t("Select Game Folder")}
                </button>
              </div>
            )}
          </div>

          {config.builds.length > 0 && (
            <div className="play-section-group">
              <div className="pane-head">
                <h2 className="pane-title">{t("Saved Builds")}</h2>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setBuildsExpanded((v) => !v)}
                >
                  {buildsExpanded ? t("Hide") : t("Manage")}
                </button>
              </div>

              {!buildsExpanded ? (
                <div className="preflight-compact-ok">
                  <span>
                    {config.builds.length === 1
                      ? t("{count} build on disk", { count: config.builds.length })
                      : t("{count} builds on disk", { count: config.builds.length })}
                  </span>
                </div>
              ) : (
                <div className="flat-list">
                  {config.builds.map((b) => {
                    const isActive = b.id === config.active_build_id;
                    const cleanTitle =
                      b.source === "github" ? b.version : b.name || b.version;
                    return (
                      <div key={b.id} className="flat-row build-row">
                        <div className="flat-row-main">
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span className="flat-row-title mono">{cleanTitle}</span>
                            {isActive && <span className="muted-pill">{t("Active")}</span>}
                          </div>
                          <span className="flat-row-sub mono">
                            {b.sha256.slice(0, 8)}
                            {b.source !== "github" ? ` · ${b.source}` : ""}
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          {!isActive && (
                            <button
                              type="button"
                              className="btn"
                              onClick={() => onSelectBuild(b.id)}
                              disabled={isBusy}
                            >
                              {t("Use")}
                            </button>
                          )}
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => onRemoveBuild(b.id)}
                            disabled={isBusy}
                            title={
                              b.source === "github"
                                ? t("Delete downloaded build from disk")
                                : t("Remove from list (keeps local file)")
                            }
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
