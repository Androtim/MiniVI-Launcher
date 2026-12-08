import { useTranslation } from "../i18n";
import { useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight, FolderOpen, Puzzle, RotateCcw, Save, Trash2, Upload } from "lucide-react";

import type {
  EnvOverride,
  HardwareInfo,
  HardwareRecommendation,
  LaunchProfile,
  LaunchSettings,
  PresentMonStatus,
  SaveBackupInfo,
  SaveFolderInfo,
  TelemetryPreview,
} from "../types/launcher";

interface SettingsViewProps {
  hardware: HardwareInfo;
  recommendation: HardwareRecommendation;
  activeBuildVersion: string | null;
  activeBuildExeName?: string | null;
  nvShaderHeapAppliedExe?: string | null;
  nvShaderHeapAppliedMb?: number | null;
  activeBuildIsV2?: boolean;
  settings: LaunchSettings;
  profiles: LaunchProfile[];
  activeProfileId: string;
  saveFolders: SaveFolderInfo[];
  saveBackups: SaveBackupInfo[];
  saveBackupBusy: boolean;
  onCreateSaveBackup: () => void;
  onRestoreSaveBackup: (backupId: string) => void;
  onImportSaveFolder: () => void;
  onDeleteSaveBackup: (backupId: string) => void;
  onOpenSavesFolder: () => void;
  enabledModsCount?: number;
  totalModsCount?: number;
  onOpenModsTab?: () => void;
  defaultCacheDir: string;
  defaultDataDir: string;
  autoUpdateLauncher: boolean;
  onToggleAutoUpdateLauncher: (enabled: boolean) => void;
  hidePrereleaseWarning: boolean;
  onToggleHidePrereleaseWarning: (hide: boolean) => void;
  autoSendReports: boolean;
  reportEndpointUrl: string | null;
  onUpdateReportPreferences: (autoSend: boolean, endpointUrl: string | null) => void;
  releaseFeedUrl: string | null;
  onUpdateReleaseFeedUrl: (url: string | null) => void;
  presenceOptIn: boolean;
  telemetryOptIn: boolean;
  telemetryInstallId: string;
  telemetryEndpointUrl: string | null;
  telemetryPreview: TelemetryPreview | null;
  onUpdateTelemetryPreferences: (
    presenceOptIn: boolean,
    telemetryOptIn: boolean,
    telemetryEndpointUrl: string | null
  ) => void;
  onResetTelemetryId: () => void;
  perfLogShareMode: "ask" | "always" | "never" | string;
  onUpdatePerfLogShareMode: (mode: "ask" | "always" | "never") => void;
  onUpdateSettings: (next: LaunchSettings) => void;
  onPickCacheDir: () => void;
  onPickDataDir: () => void;
  onRefreshSaveFolders: () => void;
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string, description: string) => void;
  onUpdateProfile: (profileId: string, name?: string | null) => void;
  onDeleteProfile: (profileId: string) => void;
  onResetRecommended: () => void;
  onCopyCommand: (cmd: string) => void;
  presentMonStatus: PresentMonStatus | null;
  installingPresentMon: boolean;
  onInstallPresentMon: () => void;
  onGrantPresentMonEtw: () => void;
  onRunFullOfflinePreload: () => void;
  fullPreloadDisabled: boolean;
  onApplySafeNvProfile?: () => void;
}

function formatSaveModified(folder: SaveFolderInfo): string {
  if (!folder.exists || folder.modified_epoch_secs === 0) {
    return "Not created yet";
  }
  const dateStr = new Date(folder.modified_epoch_secs * 1000).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return `Modified ${dateStr} · ${folder.file_count} file${folder.file_count === 1 ? "" : "s"}`;
}

const QUICK_OVERRIDES: {
  key: string;
  value: string;
  label: string;
  v2Only?: boolean;
  title?: string;
}[] = [
  { key: "VICTORY_WARMUP_RESTART", value: "0", label: "No warmup restart" },
  { key: "VICTORY_PIPELINE_BOOK", value: "1", label: "Record pipelines" },
  {
    key: "LARP_MOUSE_CAMERA",
    value: "direct",
    label: "Direct mouse camera",
    v2Only: true,
    title: "MiniXS v2.0: sets LARP_MOUSE_CAMERA=direct for direct mouse-look camera control",
  },
  { key: "VICTORY_SLOT_EVICT", value: "1", label: "Slot eviction" },
  { key: "VICTORY_NO_WATCHDOG", value: "1", label: "Disable watchdog" },
];

const V1_ONLY_OVERRIDE_SUFFIXES = new Set([
  "RAYS",
  "BVH_BUILDER",
  "AMBIENT_RT",
  "WAVE_WIDE",
  "FIRSTLANE_OWN",
  "MNK",
  "MENU_S_RES",
]);

function isMiniViV2VersionTag(version: string | null): boolean {
  const raw = (version ?? "").trim().toLowerCase();
  if (!raw) return false;
  const stripped = raw.replace(/^v/, "").split(/[-+]/)[0] ?? "";
  const parts = stripped.split(".").map((n) => Number.parseInt(n, 10));
  if (parts.length >= 2 && Number.isFinite(parts[0]) && parts[0] >= 2 && parts[0] < 2000) {
    return true;
  }
  if (parts.length >= 3 && parts.slice(0, 3).every((n) => Number.isFinite(n))) {
    const [y, m, d] = parts;
    if (y >= 2026 && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return y > 2026 || (y === 2026 && (m > 12 || (m === 12 && d >= 6)));
    }
  }
  return false;
}

function isV1OnlyOverrideKey(key: string): boolean {
  const upper = key.trim().toUpperCase();
  const suffix = upper.startsWith("VICTORY_")
    ? upper.slice("VICTORY_".length)
    : upper.startsWith("MINIVI_")
    ? upper.slice("MINIVI_".length)
    : "";
  return suffix.length > 0 && V1_ONLY_OVERRIDE_SUFFIXES.has(suffix);
}

function seriesSResToV2Preset(seriesSRes: string): string {
  switch (seriesSRes.trim().toLowerCase()) {
    case "4k":
    case "2160":
    case "2160p":
      return "4k";
    case "1440":
    case "1440p":
      return "1440p";
    case "1080to1440":
      return "1080to1440";
    case "1080":
    case "1080p":
      return "1080p";
    case "900":
    case "900p":
      return "900p";
    default:
      return "720p";
  }
}

export function SettingsView({
  hardware,
  recommendation,
  activeBuildVersion,
  activeBuildExeName,
  nvShaderHeapAppliedExe,
  nvShaderHeapAppliedMb,
  activeBuildIsV2,
  settings,
  profiles,
  activeProfileId,
  saveFolders,
  saveBackups,
  saveBackupBusy,
  onCreateSaveBackup,
  onRestoreSaveBackup,
  onImportSaveFolder,
  onDeleteSaveBackup,
  onOpenSavesFolder,
  enabledModsCount = 0,
  totalModsCount = 0,
  onOpenModsTab,
  defaultCacheDir,
  defaultDataDir,
  autoUpdateLauncher,
  onToggleAutoUpdateLauncher,
  hidePrereleaseWarning,
  onToggleHidePrereleaseWarning,
  autoSendReports,
  reportEndpointUrl,
  onUpdateReportPreferences,
  releaseFeedUrl,
  onUpdateReleaseFeedUrl,
  presenceOptIn,
  telemetryOptIn,
  telemetryInstallId,
  telemetryEndpointUrl,
  telemetryPreview,
  onUpdateTelemetryPreferences,
  onResetTelemetryId,
  perfLogShareMode,
  onUpdatePerfLogShareMode,
  onUpdateSettings,
  onPickCacheDir,
  onPickDataDir,
  onRefreshSaveFolders,
  onSelectProfile,
  onCreateProfile,
  onUpdateProfile,
  onDeleteProfile,
  onResetRecommended,
  onCopyCommand,
  presentMonStatus,
  installingPresentMon,
  onInstallPresentMon,
  onGrantPresentMonEtw,
  onRunFullOfflinePreload,
  fullPreloadDisabled,
  onApplySafeNvProfile,
}: SettingsViewProps) {
  const { t, locale, setLocale } = useTranslation();
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [telemetryPreviewOpen, setTelemetryPreviewOpen] = useState(false);
  const [newKey, setNewKey] = useState("VICTORY_");
  const [newVal, setNewVal] = useState("1");
  const [addingProfile, setAddingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [editProfileName, setEditProfileName] = useState("");
  const [updateTargetId, setUpdateTargetId] = useState("");
  const [endpointDraft, setEndpointDraft] = useState(reportEndpointUrl ?? "");
  const [feedDraft, setFeedDraft] = useState(releaseFeedUrl ?? "");
  const [telemetryEndpointDraft, setTelemetryEndpointDraft] = useState(telemetryEndpointUrl ?? "");

  const patch = (partial: Partial<LaunchSettings>) => {
    onUpdateSettings({ ...settings, ...partial });
  };

  const prefix = settings.env_prefix === "MINIVI_" ? "MINIVI_" : "VICTORY_";

  const handleKeyInputChange = (raw: string) => {
    const eqIdx = raw.indexOf("=");
    if (eqIdx !== -1) {
      const left = raw.slice(0, eqIdx).trim().toUpperCase();
      const right = raw.slice(eqIdx + 1).trim();
      setNewKey(left);
      setNewVal(right);
    } else {
      setNewKey(raw);
    }
  };

  const addOverride = (key: string, value: string) => {
    let rawKey = key.trim();
    let rawVal = value.trim();
    const eqIdx = rawKey.indexOf("=");
    if (eqIdx !== -1) {
      rawVal = rawKey.slice(eqIdx + 1).trim();
      rawKey = rawKey.slice(0, eqIdx).trim();
    }
    const cleanKey = rawKey.toUpperCase();
    if (
      cleanKey.includes("=") ||
      /\s/.test(cleanKey) ||
      (!cleanKey.startsWith("VICTORY_") &&
        !cleanKey.startsWith("MINIVI_") &&
        !cleanKey.startsWith("LARP_")) ||
      cleanKey === "VICTORY_" ||
      cleanKey === "MINIVI_" ||
      cleanKey === "LARP_"
    ) {
      return;
    }
    const existing = settings.extra_vars.filter((v) => v.key !== cleanKey);
    const next: EnvOverride[] = [
      ...existing,
      { key: cleanKey, value: rawVal, enabled: true },
    ];
    patch({ extra_vars: next });
    setNewKey(prefix);
    setNewVal("1");
  };

  const effectiveRtMode: "off" | "sw" | "hw" =
    settings.ray_tracing_mode === "hw"
      ? "hw"
      : settings.ray_tracing_mode === "sw"
      ? "sw"
      : settings.ray_tracing_mode === "off"
      ? "off"
      : settings.ray_tracing
      ? "sw"
      : "off";

  const isV2Build = Boolean(activeBuildIsV2) || isMiniViV2VersionTag(activeBuildVersion);

  const versionSupportsHwRt = (() => {
    if (isV2Build) return true;
    const raw = (activeBuildVersion ?? "").trim().toLowerCase();
    if (!raw) return true;
    if (raw === "local" || raw.startsWith("source") || raw === "dev") return true;
    const nums = raw
      .replace(/^v/, "")
      .split(/[.\-_]/)
      .slice(0, 4)
      .map((n) => Number.parseInt(n, 10));
    if (nums.length >= 4 && nums.every((n) => Number.isFinite(n))) {
      const target = [2026, 12, 3, 8];
      for (let i = 0; i < 4; i++) {
        if (nums[i] !== target[i]) return nums[i] > target[i];
      }
      return true;
    }
    return false;
  })();

  const supportsDxr11 = Boolean(hardware.gpu.supports_dxr11);

  const isPortWatchLab =
    activeProfileId === "portwatch-lab" || activeProfileId === "portwatch-lab-rt";

  const cliPreview = (() => {
    const exeLabel = isV2Build ? "MiniXS.exe" : "MiniVI.exe";
    const parts = [`${exeLabel} play <TITLE_EXE>`];
    if (isPortWatchLab) {
      parts.push("--res", "4k");
      parts.push("--dlss", hardware.gpu.supports_dlss ? "quality" : "off");
      parts.push("--fg-type", "auto");
      parts.push("--fps", "1000");
      if (settings.preload_before_launch) parts.push("--preload");
      if (!hardware.gpu.supports_dlss) {
        parts.push(
          isV2Build ? `--set ${prefix}UPSCALER=6 --set LARP_UPSCALER=fsr` : `--set ${prefix}UPSCALER=6`
        );
      }
      if (activeProfileId === "portwatch-lab-rt") {
        parts.push(
          isV2Build
            ? `--set ${prefix}HW_RT=1 --set LARP_HW_RT=1`
            : `--set ${prefix}HW_RT=1 --set ${prefix}RAYS=1`
        );
      } else {
        parts.push(isV2Build ? `--set ${prefix}HW_RT=0 --set LARP_HW_RT=0` : `--set ${prefix}HW_RT=0`);
      }
      if (settings.fullscreen) {
        parts.push(
          isV2Build
            ? `--set ${prefix}FULLSCREEN=1 --set LARP_DISPLAY_MODE=borderless`
            : `--set ${prefix}FULLSCREEN=1`
        );
      }
      parts.push(
        isV2Build
          ? `--set ${prefix}OVERLAY=1 --set LARP_PERF_OVERLAY=1`
          : `--set ${prefix}OVERLAY=1`
      );
      if (settings.gpu_adapter) {
        parts.push(
          isV2Build
            ? `--set ${prefix}ADAPTER="${settings.gpu_adapter}" --set LARP_ADAPTER="${settings.gpu_adapter}"`
            : `--set ${prefix}ADAPTER="${settings.gpu_adapter}"`
        );
      }
      if (isV2Build && settings.mouse_keyboard) {
        parts.push("--set LARP_CONTROLS=mnk --set LARP_PROMPTS=keys");
      }
      if (settings.cache_dir) {
        parts.push(
          `--set VICTORY_CACHE_DIR="${settings.cache_dir}" --set LARP_CACHE_DIR="${settings.cache_dir}"`
        );
      }
      if (settings.data_dir) {
        parts.push(
          `--set VICTORY_DATA_DIR="${settings.data_dir}" --set LARP_DATA_DIR="${settings.data_dir}"`
        );
      }
      parts.push("--set LARP_NO_MODS=1");
      return parts.join(" ");
    }
    if (settings.console_profile === "series-s") {
      parts.push("--series-s");
      if (isV2Build && settings.series_s_res !== "native") {
        parts.push("--res", seriesSResToV2Preset(settings.series_s_res));
      }
    } else if (settings.resolution === "native") {
      if (!isV2Build) {
        parts.push("--res", "1440");
      }
    } else {
      parts.push("--res", settings.resolution);
    }
    parts.push("--dlss", settings.upscaler === "dlss" ? settings.dlss_mode : "off");
    if (settings.frame_gen !== "off") {
      parts.push(
        "--framegen",
        settings.frame_gen === "auto" ? "2" : settings.frame_gen.replace("x", "")
      );
    } else if (settings.frame_gen_ready) {
      parts.push("--framegen-ready");
    }
    parts.push("--fg-type", settings.frame_gen_type);
    parts.push("--fps", String(settings.fps_limit));
    if (settings.preload_before_launch) parts.push("--preload");
    if (isV2Build && settings.stream_budget_mb && settings.stream_budget_mb > 0) {
      parts.push("--stream-budget", String(settings.stream_budget_mb));
    }
    if (settings.upscaler === "fsr") {
      parts.push(
        isV2Build ? `--set ${prefix}UPSCALER=6 --set LARP_UPSCALER=fsr` : `--set ${prefix}UPSCALER=6`
      );
    }
    if (effectiveRtMode === "hw") {
      parts.push(
        isV2Build
          ? `--set ${prefix}HW_RT=1 --set LARP_HW_RT=1`
          : `--set ${prefix}HW_RT=1 --set ${prefix}RAYS=1`
      );
    } else if (effectiveRtMode === "sw") {
      parts.push(
        isV2Build
          ? `--set ${prefix}HW_RT=0 --set LARP_HW_RT=0`
          : `--set ${prefix}BVH_BUILDER=1 --set ${prefix}RAYS=1`
      );
    } else {
      parts.push(isV2Build ? `--set ${prefix}HW_RT=0 --set LARP_HW_RT=0` : `--set ${prefix}HW_RT=0`);
    }
    if (settings.fullscreen) {
      parts.push(
        isV2Build
          ? `--set ${prefix}FULLSCREEN=1 --set LARP_DISPLAY_MODE=borderless`
          : `--set ${prefix}FULLSCREEN=1`
      );
    }
    if (isV2Build && settings.hdr) parts.push("--set LARP_HDR=1");
    const preloadThreads = (settings.preload_threads ?? "auto").trim().toLowerCase();
    if (
      isV2Build &&
      (preloadThreads === "low" ||
        preloadThreads === "medium" ||
        preloadThreads === "high" ||
        preloadThreads === "max")
    ) {
      parts.push(`--set LARP_PRELOAD_THREADS=${preloadThreads}`);
    }
    if (settings.stats_overlay) {
      parts.push(
        isV2Build
          ? `--set ${prefix}OVERLAY=1 --set LARP_PERF_OVERLAY=1`
          : `--set ${prefix}OVERLAY=1`
      );
    }
    if (settings.dred_mode !== "off") {
      parts.push(
        isV2Build
          ? `--set ${prefix}D3D12_DRED=${settings.dred_mode} --set LARP_D3D12_DRED=1`
          : `--set ${prefix}D3D12_DRED=${settings.dred_mode}`
      );
    }
    if (settings.log_level !== "info") {
      parts.push(
        isV2Build
          ? `--set ${prefix}LOG=${settings.log_level} --set LARP_LOG=${settings.log_level}`
          : `--set ${prefix}LOG=${settings.log_level}`
      );
    }
    if (settings.gpu_adapter) {
      parts.push(
        isV2Build
          ? `--set ${prefix}ADAPTER="${settings.gpu_adapter}" --set LARP_ADAPTER="${settings.gpu_adapter}"`
          : `--set ${prefix}ADAPTER="${settings.gpu_adapter}"`
      );
    }
    if (settings.skip_intro) {
      parts.push(
        isV2Build
          ? `--set LARP_SKIP_INTRO=1`
          : `--set ${prefix}SKIP_BINK=1`
      );
    }
    if (isV2Build && settings.mouse_keyboard) {
      parts.push("--set LARP_CONTROLS=mnk --set LARP_PROMPTS=keys");
    }
    if (settings.cache_dir) {
      parts.push(
        `--set VICTORY_CACHE_DIR="${settings.cache_dir}" --set LARP_CACHE_DIR="${settings.cache_dir}"`
      );
    }
    if (settings.data_dir) {
      parts.push(
        `--set VICTORY_DATA_DIR="${settings.data_dir}" --set LARP_DATA_DIR="${settings.data_dir}"`
      );
    }
    for (const v of settings.extra_vars) {
      if (v.enabled && v.key.trim()) parts.push(`--set ${v.key.trim()}=${v.value.trim()}`);
    }
    return parts.join(" ");
  })();

  const isBuiltinProfile = (id: string) =>
    id === "default" ||
    id === "safe-8gb-16gb" ||
    id === "portwatch-lab" ||
    id === "portwatch-lab-rt";
  const isSafe8GbProfile = activeProfileId === "safe-8gb-16gb";
  const isCustomProfile = !isBuiltinProfile(activeProfileId);
  const customProfiles = profiles.filter((p) => !isBuiltinProfile(p.id));
  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? null;
  const isPortWatchRt = activeProfileId === "portwatch-lab-rt";
  const settingsDifferFromActiveProfile = activeProfile
    ? isPortWatchLab
      ? JSON.stringify({ ...activeProfile.settings, fullscreen: settings.fullscreen }) !==
        JSON.stringify(settings)
      : JSON.stringify(activeProfile.settings) !== JSON.stringify(settings)
    : false;
  const effectiveUpdateTargetId = customProfiles.some((p) => p.id === updateTargetId)
    ? updateTargetId
    : customProfiles[0]?.id ?? "";

  const isPortWatchCompliant =
    settings.console_profile === "series-x" &&
    settings.resolution === "4k" &&
    ((settings.upscaler === "dlss" && settings.dlss_mode === "quality") ||
      settings.upscaler === "fsr") &&
    settings.frame_gen === "off" &&
    !settings.frame_gen_ready &&
    settings.fps_limit >= 1000 &&
    settings.stats_overlay &&
    settings.dred_mode === "off" &&
    (isPortWatchRt ? effectiveRtMode !== "off" : effectiveRtMode === "off");

  return (
    <div className="view-pad">
      <div className="flat-row">
        <label className="flat-row-title" htmlFor="launcher-language">{t("Language")}</label>
        <select
          id="launcher-language"
          className="select"
          value={locale}
          onChange={(event) => setLocale(event.target.value === "zh-CN" ? "zh-CN" : "en")}
        >
          <option value="en" lang="en">English</option>
          <option value="zh-CN" lang="zh-CN">简体中文</option>
        </select>
      </div>
      <div className="view-head">
        <div>
          <h1 className="view-title">{t("Settings")}</h1>
          <p className="view-sub">{t(recommendation.headline)}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select
            aria-label={t("Active profile")}
            className="select"
            value={activeProfileId}
            onChange={(e) => {
              setEditingProfile(false);
              onSelectProfile(e.target.value);
            }}
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {t("Profile: ")}{isBuiltinProfile(p.id) ? t(p.name) : p.name}
              </option>
            ))}
          </select>
          {isCustomProfile && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setAddingProfile(false);
                setEditProfileName(activeProfile?.name ?? "");
                setEditingProfile((v) => !v);
              }}
              title={t("Changes auto-save to this custom profile — click to rename or save explicitly")}
            >
              <Save size={13} />
              <span>{t("Update Profile")}</span>
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => {
              setEditingProfile(false);
              setAddingProfile((v) => !v);
            }}
          >
            {t("New Profile")}
          </button>
          {isCustomProfile && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setEditingProfile(false);
                onDeleteProfile(activeProfileId);
              }}
              title={t("Delete active profile")}
            >
              <Trash2 size={14} />
            </button>
          )}
          <button type="button" className="btn" onClick={onResetRecommended}>
            {isPortWatchLab ? t("Restore Lab Specs") : t("Reset Auto")}
          </button>
        </div>
      </div>

      {!isCustomProfile && settingsDifferFromActiveProfile && (
        <div
          className="notice-strip warn"
          style={{ flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}
        >
          <span style={{ fontSize: 12 }}>
            {t("Built-in profile ")}<strong>{t(activeProfile?.name)}</strong> {t(" cannot be overwritten — your tweaks apply to this session only.")}
          </span>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
            {customProfiles.length > 0 && (
              <>
                <select
                  aria-label={t("Custom profile to update")}
                  className="select"
                  style={{ height: 26, fontSize: 11.5 }}
                  value={effectiveUpdateTargetId}
                  onChange={(e) => setUpdateTargetId(e.target.value)}
                >
                  {customProfiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ height: 26, padding: "0 9px", fontSize: 11.5 }}
                  onClick={() => {
                    if (effectiveUpdateTargetId) {
                      onUpdateProfile(effectiveUpdateTargetId, null);
                    }
                  }}
                >
                  <Save size={12} />
                  <span>{t("Update Profile")}</span>
                </button>
              </>
            )}
            <button
              type="button"
              className="btn"
              style={{ height: 26, padding: "0 9px", fontSize: 11.5 }}
              onClick={() => setAddingProfile(true)}
            >
              {t("Save as New")}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ height: 26, padding: "0 9px", fontSize: 11.5 }}
              onClick={() => onSelectProfile(activeProfileId)}
            >
              {t("Revert")}
            </button>
          </div>
        </div>
      )}

      {editingProfile && isCustomProfile && (
        <div className="notice-strip">
          <input
            type="text"
            className="input"
            style={{ flex: 1 }}
            placeholder={t("Custom profile name...")}
            value={editProfileName}
            onChange={(e) => setEditProfileName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && editProfileName.trim()) {
                onUpdateProfile(activeProfileId, editProfileName.trim());
                setEditingProfile(false);
              }
            }}
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onUpdateProfile(activeProfileId, editProfileName.trim() || null);
              setEditingProfile(false);
            }}
          >
            {t("Save Changes")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setEditingProfile(false)}>
            {t("Cancel")}
          </button>
        </div>
      )}

      {isSafe8GbProfile && (() => {
        const expectedExe = activeBuildExeName?.trim() || "MiniXS.exe";
        const isSafeNv1024Applied = Boolean(
          nvShaderHeapAppliedExe &&
            nvShaderHeapAppliedExe.trim().toLowerCase() === expectedExe.toLowerCase() &&
            nvShaderHeapAppliedMb === 1024
        );
        return (
          <div
            className="notice-strip"
            style={{ justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1, minWidth: 260 }}>
              <strong>{t("8 GB VRAM / 16 GB RAM Safe Profile Active")}</strong>
              <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>
                {t("Tuned for 8 GB VRAM + 16 GB RAM rigs: Series S (1080p) ·")}{" "}
                {hardware.gpu.supports_dlss ? t("DLSS Quality") : t("FSR Quality")} {t(" · RT Off ·")}{" "}
                {t("Frame Gen Off ·")}{" "}
                {settings.stream_budget_mb ? (
                  <span className="mono">--stream-budget {settings.stream_budget_mb}</span>
                ) : (
                  <span>{t("Auto Stream Budget (DXGI Smart Memory)")}</span>
                )}
                .
                {hardware.gpu.vendor === "nvidia" && !isSafeNv1024Applied && (
                  <>
                    {" "}
                    {t("On NVIDIA GPUs, also apply ")}<span className="mono">nv-profile --mb 1024</span> {t(" once so shader heap stays safely within 16 GB system RAM.")}
                  </>
                )}
              </span>
            </div>
            {hardware.gpu.vendor === "nvidia" && onApplySafeNvProfile && (
              isSafeNv1024Applied ? (
                <span className="lab-badge ok" style={{ flexShrink: 0 }}>
                  {t("✓ 1024 MB heap applied")}
                </span>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ height: 27, padding: "0 11px", fontSize: 11.5, flexShrink: 0 }}
                  onClick={onApplySafeNvProfile}
                >
                  {t("Apply nv-profile --mb 1024 (Admin)")}
                </button>
              )
            )}
          </div>
        );
      })()}

      {isPortWatchLab && (
        <div
          className={`notice-strip ${isPortWatchCompliant ? "" : "warn"}`}
          style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: 10 }}>
            <strong>
              {isPortWatchCompliant
                ? t("PortWatch Lab Report Specs Active — 1440p → 4K (Render 2560×1440, Output 3840×2160)")
                : t("Modified from PortWatch Lab Specs")}
            </strong>
            {!isPortWatchCompliant && (
              <button
                type="button"
                className="btn btn-primary"
                style={{ height: 24, padding: "0 9px", fontSize: 11.5 }}
                onClick={onResetRecommended}
              >
                {t("Restore Exact Specs")}
              </button>
            )}
          </div>
          <span style={{ color: "var(--text-secondary)", fontSize: 12 }}>
            {t("Locked to vanilla 1440p → 4K · Quality Upscaler (DLSS/FSR Quality) · Frame Generation Off · F3 FPS Overlay On · Uncapped FPS · DRED Off · No custom flags or driver upscaling (RSR/NIS).")}{" "}
            {t("Windowed or Borderless Fullscreen can be toggled freely below (ideal for 21:9 / 32:9 ultrawide monitors).")}
          </span>
          <span style={{ color: "var(--text-primary)", fontSize: 12 }}>
            {t("Custom settings & mods are temporarily bypassed for clean Lab reports (")}
            <span className="mono">LARP_NO_MODS=1</span>{t(") and automatically restored when you switch profiles.")}
          </span>
          <span style={{ color: "var(--text-muted)", fontSize: 11.5 }}>
            {t("On a 1440p or 1080p display, MiniXS v2.1.0-rc.2+ captures true 3840×2160 backbuffer screenshots natively on F12 into your Screenshots folder.")}
          </span>
        </div>
      )}

      {addingProfile && (
        <div className="notice-strip" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="text"
              className="input"
              style={{ flex: 1 }}
              placeholder={t("Name for new profile (copies current settings)...")}
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (!profileName.trim()) return;
                onCreateProfile(profileName.trim(), "");
                setProfileName("");
                setAddingProfile(false);
              }}
            >
              {t("Save New")}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setAddingProfile(false)}>
              {t("Cancel")}
            </button>
          </div>
          {customProfiles.length > 0 && (
            <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: "var(--text-secondary)" }}>
              <span>{t("Or update an existing custom profile:")}</span>
              <select
                aria-label={t("Existing custom profile to overwrite")}
                className="select"
                style={{ height: 26, fontSize: 12 }}
                value={effectiveUpdateTargetId}
                onChange={(e) => setUpdateTargetId(e.target.value)}
              >
                {customProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn"
                style={{ height: 26, padding: "0 10px", fontSize: 12 }}
                onClick={() => {
                  if (!effectiveUpdateTargetId) return;
                  onUpdateProfile(effectiveUpdateTargetId, null);
                  setAddingProfile(false);
                }}
              >
                {t("Update Existing")}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Graphics */}
      <section className="section-block">
        <h2 className="section-heading">{t("Graphics")}</h2>
        <p
          style={{
            margin: "0 0 8px",
            fontSize: 12,
            color: "var(--text-muted)",
            lineHeight: 1.45,
          }}
        >
          {t("Adjust Profile, Resolution, DLSS/FSR, Ray Tracing, and FPS Cap here (clean per-launch flags). Leave in-game ")}<span className="mono">F10</span> {t(" Graphics on default so overrides don't stick across restarts.")}
        </p>
        <div className="flat-list">
          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Console Profile")}</span>
              <span className="flat-row-sub">
                {t("Series X for 10 GB+ VRAM; Series S for 8 GB headroom and faster frame pacing.")}
              </span>
            </div>
            <div className="seg">
              <button
                type="button"
                className={settings.console_profile === "series-s" ? "active" : ""}
                onClick={() => patch({ console_profile: "series-s" })}
              >
                Series S
              </button>
              <button
                type="button"
                className={settings.console_profile === "series-x" ? "active" : ""}
                onClick={() => patch({ console_profile: "series-x" })}
              >
                Series X
              </button>
            </div>
          </div>

          {settings.console_profile === "series-x" ? (
            <div className="flat-row">
              <div className="flat-row-main">
                <span className="flat-row-title">{t("Output Resolution")}</span>
                <span className="flat-row-sub">
                  {isV2Build
                    ? t("Native / Desktop omits --res (leaves LARP_RESOLUTION unset) so 21:9 and 32:9 ultrawide monitors keep native aspect ratio without 16:9 stretching.")
                    : t("Native 1440p, 1080p upscaled to 1440p, or stock 4K.")}
                </span>
              </div>
              <select
                className="select"
                value={settings.resolution}
                onChange={(e) => patch({ resolution: e.target.value })}
              >
                <option value="native">
                  {isV2Build
                    ? t("Native / Desktop (Ultrawide safe)")
                    : t("Native / Desktop (1440p on v1)")}
                </option>
                <option value="1080to1440">1080p -&gt; 1440p (16:9)</option>
                <option value="1440">1440p (2560x1440, 16:9)</option>
                <option value="4k">4K (3840x2160, 16:9)</option>
              </select>
            </div>
          ) : (
            <div className="flat-row">
              <div className="flat-row-main">
                <span className="flat-row-title">
                  {isV2Build ? t("Series S Resolution") : t("Series S Scene Height")}
                </span>
                <span className="flat-row-sub">
                  {isV2Build
                    ? t("Choose Native / Desktop for ultrawide (omits --res), or 1080p / 900p / 720p.")
                    : t("Paired with DLSS mode when DLSS is enabled.")}
                </span>
              </div>
              <select
                className="select"
                value={settings.series_s_res}
                onChange={(e) => patch({ series_s_res: e.target.value })}
              >
                {isV2Build && (
                  <option value="native">{t("Native / Desktop (Ultrawide safe)")}</option>
                )}
                <option value="1080">{isV2Build ? "1080p" : "1080p (DLAA)"}</option>
                <option value="900">900p</option>
                <option value="720">{isV2Build ? "720p" : t("720p (Quality)")}</option>
                {(!isV2Build || settings.series_s_res === "626") && (
                  <option value="626">
                    {isV2Build ? t("626p (v1 only -> 720p)") : t("626p (Balanced)")}
                  </option>
                )}
                {(!isV2Build || settings.series_s_res === "540") && (
                  <option value="540">
                    {isV2Build ? t("540p (v1 only -> 720p)") : t("540p (Performance)")}
                  </option>
                )}
              </select>
            </div>
          )}

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Upscaler")}</span>
              <span className="flat-row-sub">
                {hardware.gpu.supports_dlss
                  ? t("NVIDIA DLSS supported on this GPU.")
                  : t("Built-in / FSR upscaling recommended on non-RTX GPUs.")}
              </span>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <div className="seg">
                {(["dlss", "fsr", "off"] as const).map((u) => (
                  <button
                    key={u}
                    type="button"
                    className={settings.upscaler === u ? "active" : ""}
                    onClick={() =>
                      patch({
                        upscaler: u,
                        dlss_mode:
                          u === "dlss" && settings.dlss_mode === "off"
                            ? "quality"
                            : settings.dlss_mode,
                      })
                    }
                  >
                    {u === "dlss" ? "DLSS" : u === "fsr" ? "FSR" : t("Off")}
                  </button>
                ))}
              </div>
              {settings.upscaler === "dlss" && (
                <select
                  className="select"
                  value={settings.dlss_mode === "off" ? "quality" : settings.dlss_mode}
                  onChange={(e) => patch({ dlss_mode: e.target.value })}
                >
                  <option value="dlaa">DLAA</option>
                  <option value="quality">{t("Quality")}</option>
                  <option value="balanced">{t("Balanced")}</option>
                  <option value="performance">{t("Performance")}</option>
                </select>
              )}
            </div>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Frame Generation")}</span>
              <span className="flat-row-sub">{t("Uses ~1.5-2 GB extra VRAM. Auto picks DLSS FG (RTX 40/50) or FSR 3.")}</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <select
                className="select"
                value={settings.frame_gen}
                onChange={(e) => patch({ frame_gen: e.target.value })}
              >
                <option value="off">{t("Off")}</option>
                <option value="auto">{t("Auto (2x)")}</option>
                <option value="2x">2x</option>
                <option value="3x">3x</option>
                <option value="4x">4x</option>
              </select>
              <select
                className="select"
                value={settings.frame_gen_type}
                onChange={(e) => patch({ frame_gen_type: e.target.value })}
              >
                <option value="auto">{t("Backend: Auto")}</option>
                <option value="dlss">{t("Backend: DLSS")}</option>
                <option value="fsr">{t("Backend: FSR 3")}</option>
              </select>
            </div>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Ray Tracing")}</span>
              <span className="flat-row-sub">
                {isV2Build
                  ? effectiveRtMode === "hw"
                    ? t("Hardware RT (DXR 1.1) — recommended default on MiniXS v2.0 (~270 MB VRAM, 30+ fps on 8 GB RTX). Required for RTGI indirect lighting in interiors and at night.")
                    : effectiveRtMode === "sw"
                    ? t("Software RT is v1-only — switch to Hardware RT (DXR 1.1) on MiniXS v2.0, otherwise night and interiors will be pitch black without RTGI.")
                    : t("Ray Tracing Off (LARP_HW_RT=0) — Warning: MiniXS v2.0 relies on Hardware RTGI for indirect lighting, so night and interiors will appear very dark / pitch black.")
                  : effectiveRtMode === "hw"
                  ? t("Hardware RT (DXR 1.1) — uses dedicated RT cores (RTX / RDNA 2+ / Arc; requires v2026.12.03.08+).")
                  : effectiveRtMode === "sw"
                  ? t("Software RT — compute BVH ray-traced lighting (works on all GPUs; heavier GPU load).")
                  : supportsDxr11 && versionSupportsHwRt
                  ? t("Ray-traced lighting. Hardware RT (DXR 1.1) is recommended on your GPU when turning RT on.")
                  : supportsDxr11
                  ? t("Ray-traced lighting. Update to v2026.12.03.08+ or v2.0 to use Hardware RT (DXR 1.1).")
                  : t("Ray-traced lighting (Hardware RT requires NVIDIA RTX, AMD RDNA 2+, or Intel Arc).")}
              </span>
            </div>
            <div className="seg">
              <button
                type="button"
                className={
                  effectiveRtMode === "off" || (isV2Build && effectiveRtMode === "sw")
                    ? "active"
                    : ""
                }
                onClick={() => patch({ ray_tracing: false, ray_tracing_mode: "off" })}
                title={
                  isV2Build
                    ? t("Warning: MiniXS v2.0 relies on Hardware RTGI for indirect lighting — disabling RT (LARP_HW_RT=0) makes night and interiors very dark / pitch black.")
                    : t("Disable Ray Tracing (VICTORY_HW_RT=0)")
                }
              >
                {t("Off")}
              </button>
              {!isV2Build && (
                <button
                  type="button"
                  className={effectiveRtMode === "sw" ? "active" : ""}
                  onClick={() => patch({ ray_tracing: true, ray_tracing_mode: "sw" })}
                  title={t("Software RT (v1 only: VICTORY_BVH_BUILDER=1, VICTORY_RAYS=1)")}
                >
                  {t("Software RT")}
                </button>
              )}
              <button
                type="button"
                className={effectiveRtMode === "hw" ? "active" : ""}
                disabled={!supportsDxr11}
                onClick={() => patch({ ray_tracing: true, ray_tracing_mode: "hw" })}
                title={
                  supportsDxr11
                    ? isV2Build
                      ? t("Hardware RT DXR 1.1 (VICTORY_HW_RT=1, LARP_HW_RT=1 — recommended default on MiniXS v2.0)")
                      : t("Hardware RT DXR 1.1 (VICTORY_HW_RT=1, VICTORY_RAYS=1 — v2026.12.03.08+)")
                    : t("Requires NVIDIA RTX, AMD RDNA 2+ (RX 6000+), or Intel Arc GPU")
                }
              >
                {t("Hardware RT (DXR 1.1)")}
              </button>
            </div>
          </div>

          {isV2Build && (
            <div className="flat-row">
              <div className="flat-row-main">
                <span className="flat-row-title">{t("Texture Stream Budget")}</span>
                <span className="flat-row-sub">
                  {settings.stream_budget_mb
                    ? t("Manual override (--stream-budget {0}). Click Auto (Recommended) to let MiniXS v2.1+ DXGI Smart Memory manage VRAM dynamically.", settings.stream_budget_mb)
                    : t("Auto (Recommended) — omits --stream-budget so MiniXS v2.1+ built-in DXGI Auto Stream Budget manages VRAM dynamically without blurry textures.")}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <button
                  type="button"
                  className={!settings.stream_budget_mb ? "btn btn-primary" : "btn"}
                  style={{ height: 30, padding: "0 11px", fontSize: 12 }}
                  onClick={() => patch({ stream_budget_mb: null })}
                  title={t("Clear manual override and let MiniXS v2.1+ DXGI Smart Memory manage VRAM automatically")}
                >
                  {t("Auto (Recommended)")}
                </button>
                <div style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <input
                    type="number"
                    className="input mono"
                    style={{ width: 90, textAlign: "right" }}
                    min={512}
                    max={16384}
                    step={100}
                    placeholder={t("Auto")}
                    aria-label={t("Manual texture stream budget in MB")}
                    value={settings.stream_budget_mb ?? ""}
                    onChange={(e) => {
                      const raw = e.target.value.trim();
                      if (!raw) {
                        patch({ stream_budget_mb: null });
                        return;
                      }
                      const parsed = Number.parseInt(raw, 10);
                      if (Number.isFinite(parsed) && parsed > 0) {
                        patch({ stream_budget_mb: Math.min(16384, parsed) });
                      }
                    }}
                  />
                  <span className="mono" style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                    MB
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Display & Input */}
      <section className="section-block">
        <h2 className="section-heading">{t("Display & Input")}</h2>
        <div className="flat-list">
          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Fullscreen")}</span>
              <span className="flat-row-sub">
                {isPortWatchLab
                  ? t("Launch in borderless fullscreen instead of windowed mode. Unlocked on PortWatch Lab presets — use Windowed on 21:9 / 32:9 ultrawide monitors to avoid 16:9 stretching.")
                  : t("Launch in fullscreen instead of windowed mode.")}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.fullscreen}
                onChange={(e) => patch({ fullscreen: e.target.checked })}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          {isV2Build && (
            <div className="flat-row">
              <div className="flat-row-main">
                <span className="flat-row-title">{t("HDR Output (LARP_HDR=1)")}</span>
                <span className="flat-row-sub">
                  {t("Enables HDR10 output on HDR-capable displays with Windows HDR turned on (MiniXS v2.0+).")}
                </span>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={Boolean(settings.hdr)}
                  onChange={(e) => patch({ hdr: e.target.checked })}
                />
                <span className="switch-track"><span className="switch-thumb" /></span>
              </label>
            </div>
          )}

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("F3 Stats Overlay on Startup")}</span>
              <span className="flat-row-sub">{t("Show FPS, frame time, and VRAM immediately on launch.")}</span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.stats_overlay}
                onChange={(e) => patch({ stats_overlay: e.target.checked })}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Frame Rate Limit")}</span>
              <span className="flat-row-sub">{t("Cap maximum FPS or leave uncapped for benchmarking.")}</span>
            </div>
            <select
              className="select mono"
              value={settings.fps_limit}
              onChange={(e) => patch({ fps_limit: Number(e.target.value) })}
            >
              <option value={1000}>{t("Uncapped")}</option>
              <option value={30}>30 FPS</option>
              <option value={60}>60 FPS</option>
              <option value={90}>90 FPS</option>
              <option value={120}>120 FPS</option>
              <option value={144}>144 FPS</option>
            </select>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Mouse & Keyboard Input")}</span>
              <span className="flat-row-sub">
                {isV2Build ? (
                  <>
                    {t("Enable for Mouse & Keyboard controls with PC keyboard prompts (")}
                    <span className="mono">LARP_CONTROLS=mnk</span>,{" "}
                    <span className="mono">LARP_PROMPTS=keys</span>{t("). Leave off for Auto mode so controllers work out of the box.")}
                  </>
                ) : (
                  <>
                    {t("Temporarily disables physical controllers until coexistence ships. Enable for Keyboard + Mouse (")}<span className="mono">VICTORY_MNK=1</span>{t("), or leave off for controllers (synced to victory-settings.txt so in-game F1 toggles also work).")}
                  </>
                )}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.mouse_keyboard}
                onChange={(e) => patch({ mouse_keyboard: e.target.checked })}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Skip Intro Videos")}</span>
              <span className="flat-row-sub">{t("Faster startup loop for repeated testing.")}</span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.skip_intro}
                onChange={(e) => patch({ skip_intro: e.target.checked })}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>
        </div>
      </section>

      {/* Storage & Save Profiles */}
      <section className="section-block">
        <div className="section-heading">
          <span>{t("Storage & Save Profiles")}</span>
          <button
            type="button"
            className="btn-ghost"
            style={{ fontSize: 11, fontWeight: 500 }}
            onClick={onRefreshSaveFolders}
          >
            {t("Rescan Saves")}
          </button>
        </div>
        <div className="flat-list">
          <div className="flat-row" style={{ alignItems: "flex-start" }}>
            <div className="flat-row-main">
              <span className="flat-row-title">
                {t("Save Profile / Saves Folder (VICTORY_DATA_DIR / LARP_DATA_DIR)")}
              </span>
              <span className="flat-row-sub">
                {t("Defaults to ")}<span className="mono">{defaultDataDir}</span> {t(" so saves from other forks carry over automatically.")}
              </span>
              {(() => {
                const activePath = settings.data_dir ?? defaultDataDir;
                const activeFolder = saveFolders.find(
                  (f) => f.path.toLowerCase() === activePath.toLowerCase()
                );
                const isEmptyCustom =
                  Boolean(settings.data_dir) &&
                  (!activeFolder || !activeFolder.exists || activeFolder.file_count === 0);
                return (
                  <>
                    <span className="flat-row-sub mono" style={{ marginTop: 2 }}>
                      {activePath}
                      {activeFolder ? ` · ${formatSaveModified(activeFolder)}` : ""}
                    </span>
                    {isEmptyCustom && (
                      <span className="flat-row-sub" style={{ marginTop: 3, color: "var(--warn)" }}>
                        {t("This custom save folder currently has no save files — click Reset for default saves, or use Import Folder below to copy your existing saves in.")}
                      </span>
                    )}
                  </>
                );
              })()}
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              <select
                aria-label={t("Save Profile Folder")}
                className="select"
                style={{ maxWidth: 270 }}
                value={settings.data_dir ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  patch({ data_dir: val === "" ? null : val });
                }}
              >
                {saveFolders.map((folder) => (
                  <option
                    key={folder.path}
                    value={folder.is_default ? "" : folder.path}
                  >
                    {folder.label} — {t(formatSaveModified(folder))}
                  </option>
                ))}
              </select>
              <button type="button" className="btn" onClick={onPickDataDir}>
                {t("Browse...")}
              </button>
              {settings.data_dir && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => patch({ data_dir: null })}
                  title={t("Reset to {0}", defaultDataDir)}
                >
                  {t("Reset")}
                </button>
              )}
            </div>
          </div>

          <div className="flat-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
              <div className="flat-row-main">
                <span className="flat-row-title">
                  {t("Local Save Backups & Import")}
                </span>
                <span className="flat-row-sub">
                  {t("Back up, restore, or import your own local")}{" "}
                  <span className="mono">00000000-0000-0000-0000-00007952987a</span> {t(" save storage. Restoring or importing automatically creates a safety backup of your current saves first.")}
                </span>
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", flexShrink: 0 }}>
                <button
                  type="button"
                  className="btn"
                  disabled={saveBackupBusy}
                  onClick={onCreateSaveBackup}
                  title={t("Copy your current local save files into a timestamped backup folder")}
                >
                  <Save size={13} />
                  <span>{t("Backup Saves")}</span>
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={saveBackupBusy || fullPreloadDisabled}
                  onClick={onImportSaveFolder}
                  title={t("Import one of your own local save folders into the active save directory (auto-backs up current saves first)")}
                >
                  <Upload size={13} />
                  <span>{t("Import Folder...")}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={onOpenSavesFolder}
                  title={t("Open active saves folder in Windows Explorer")}
                >
                  <FolderOpen size={13} />
                  <span>{t("Open Folder")}</span>
                </button>
              </div>
            </div>
            {saveBackups.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 5,
                  padding: "8px 10px",
                  borderRadius: 6,
                  border: "1px solid var(--border)",
                  background: "var(--bg-control)",
                }}
              >
                {saveBackups.slice(0, 8).map((b) => {
                  const dateLabel =
                    b.created_epoch_secs > 0
                      ? new Date(b.created_epoch_secs * 1000).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "";
                  const kb = Math.max(1, Math.round(b.total_bytes / 1024));
                  return (
                    <div
                      key={b.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        fontSize: 12,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0, flexWrap: "wrap" }}>
                        <strong style={{ color: "var(--text-primary)" }}>{b.label}</strong>
                        <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                          {dateLabel ? `${dateLabel} · ` : ""}
                          {b.file_count} {t(" file")}{b.file_count === 1 ? "" : "s"} · {kb} KB
                        </span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                        <button
                          type="button"
                          className="btn"
                          style={{ height: 24, padding: "0 8px", fontSize: 11 }}
                          disabled={saveBackupBusy || fullPreloadDisabled}
                          onClick={() => onRestoreSaveBackup(b.id)}
                          title={t("Restore this backup into your active save directory (creates a pre-restore safety backup first)")}
                        >
                          <RotateCcw size={11} />
                          <span>{t("Restore")}</span>
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 24, height: 24 }}
                          disabled={saveBackupBusy}
                          onClick={() => onDeleteSaveBackup(b.id)}
                          title={t("Delete this local backup")}
                          aria-label={t("Delete save backup {0}", b.label)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flat-row" style={{ alignItems: "flex-start" }}>
            <div className="flat-row-main">
              <span className="flat-row-title">
                {t("Cache Folder (VICTORY_CACHE_DIR / LARP_CACHE_DIR)")}
              </span>
              <span className="flat-row-sub">
                {t("Translated shaders and pipeline caches. Move to another drive if C: is low on space.")}
              </span>
              <span className="flat-row-sub mono" style={{ marginTop: 2 }}>
                {settings.cache_dir ?? `${defaultCacheDir} (default)`}
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              <button type="button" className="btn" onClick={onPickCacheDir}>
                {t("Browse...")}
              </button>
              {settings.cache_dir && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => patch({ cache_dir: null })}
                  title={t("Reset to {0}", defaultCacheDir)}
                >
                  {t("Reset")}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Compact shortcut to dedicated Mods tab */}
      {onOpenModsTab && (
        <section className="section-block">
          <h2 className="section-heading">{t("Mods (MiniXS v2.1.0+)")}</h2>
          <div className="flat-list">
            <div className="flat-row">
              <div className="flat-row-main">
                <span className="flat-row-title" style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                  <Puzzle size={14} strokeWidth={1.9} />
                  <span>{t("Native Mod Manager")}</span>
                </span>
                <span className="flat-row-sub">
                  {t("Add, toggle, or remove ")}<span className="mono">.dll</span> /{" "}
                  <span className="mono">.asi</span> {t(" mods and manage ")}<span className="mono">winmm.dll</span>{" "}
                  {t("proxies in the dedicated Mods tab.")}{" "}
                  {totalModsCount > 0
                    ? t("({0} active of {1} installed)", enabledModsCount, totalModsCount)
                    : t("(No mods installed yet)")}
                </span>
              </div>
              <button
                type="button"
                className="btn"
                style={{ flexShrink: 0 }}
                onClick={onOpenModsTab}
              >
                <span>{t("Manage Mods")}</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Diagnostics & Testing */}
      <section className="section-block">
        <h2 className="section-heading">{t("Diagnostics & Testing")}</h2>
        <div className="flat-list">
          <div className="flat-row" style={{ alignItems: "flex-start" }}>
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Auto-Start PresentMon Once In-World (Silent ETW)")}</span>
              <span className="flat-row-sub">
                {t("When silent ETW permission is enabled, automatically starts PresentMon after")}{" "}
                <span className="mono">{t("draws/frame ≥ 500")}</span> {t(" is sustained for ~10s in-world so menu/loading frames are never recorded. Manual capture via")}{" "}
                <span className="mono">F9</span> {t(" or the ")}<strong>{t("Start Capture")}</strong> {t(" button on Play always works regardless of this toggle.")}
              </span>
              {presentMonStatus && !presentMonStatus.etw_ready && (
                <span className="flat-row-sub" style={{ marginTop: 4, color: "var(--warn)" }}>
                  {t("Disabled until silent ETW (Performance Log Users) is enabled so PresentMon never interrupts gameplay with a UAC prompt mid-game.")}
                </span>
              )}
              {presentMonStatus && (
                <span className="flat-row-sub" style={{ marginTop: 4 }}>
                  <span style={{ color: presentMonStatus.binary_path && presentMonStatus.etw_ready ? "var(--ok)" : "var(--text-muted)" }}>
                    {presentMonStatus.status_note}
                  </span>
                </span>
              )}
              {presentMonStatus && (!presentMonStatus.binary_path || !presentMonStatus.etw_ready) && (
                <div style={{ display: "flex", gap: 6, marginTop: 6, flexWrap: "wrap" }}>
                  {!presentMonStatus.binary_path && (
                    <button
                      type="button"
                      className="btn"
                      style={{ height: 26, padding: "0 10px", fontSize: 11.5 }}
                      disabled={installingPresentMon}
                      onClick={onInstallPresentMon}
                    >
                      {installingPresentMon ? t("Downloading...") : t("Install PresentMon (MIT)")}
                    </button>
                  )}
                  {!presentMonStatus.etw_ready && (
                    <button
                      type="button"
                      className="btn"
                      style={{ height: 26, padding: "0 10px", fontSize: 11.5 }}
                      onClick={onGrantPresentMonEtw}
                    >
                      {t("Enable Silent ETW (Performance Log Users)")}
                    </button>
                  )}
                </div>
              )}
            </div>
            <label className="switch">
              <input
                type="checkbox"
                disabled={!presentMonStatus?.etw_ready}
                checked={Boolean(presentMonStatus?.etw_ready && settings.auto_capture_presentmon)}
                onChange={(e) => patch({ auto_capture_presentmon: e.target.checked })}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("D3D12 DRED Crash Breadcrumbs")}</span>
              <span className="flat-row-sub">
                {t("Off by default. Light and Full are for GPU crash debugging only and hurt FPS.")}
              </span>
            </div>
            <div className="seg">
              {(["off", "light", "full"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={settings.dred_mode === m ? "active" : ""}
                  title={
                    m === "off"
                      ? t("Recommended for normal play and benchmarking (no driver overhead)")
                      : m === "light"
                      ? t("GPU crash debugging only — reduces FPS")
                      : t("GPU crash debugging only — noticeable NVIDIA driver overhead and lower FPS")
                  }
                  onClick={() => patch({ dred_mode: m })}
                >
                  {m === "off" ? t("Off") : m === "light" ? t("Light") : t("Full")}
                </button>
              ))}
            </div>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Hide prerelease warning banner for test builds")}</span>
              <span className="flat-row-sub">
                {t("Replaces the prerelease caution/recall banner on ")}<span className="mono">-test.N</span>{" "}
                {t("builds with a subtle ")}<span className="mono">{t("Tester Preview Build")}</span> {t(" pill (always enabled automatically for verified testers; recalled stable builds still warn).")}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={hidePrereleaseWarning}
                onChange={(e) => onToggleHidePrereleaseWarning(e.target.checked)}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Log Verbosity")}</span>
              <span className="flat-row-sub">{t("Use Debug or Trace when capturing detailed bug reports.")}</span>
            </div>
            <div className="seg">
              {(["info", "debug", "trace"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={settings.log_level === lvl ? "active" : ""}
                  onClick={() => patch({ log_level: lvl })}
                >
                  {lvl[0].toUpperCase() + lvl.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("GPU Adapter")}</span>
              <span className="flat-row-sub">{t("Pin a specific Direct3D 12 adapter on multi-GPU systems.")}</span>
            </div>
            <select
              className="select"
              style={{ maxWidth: 280 }}
              value={settings.gpu_adapter ?? ""}
              onChange={(e) => patch({ gpu_adapter: e.target.value || null })}
            >
              <option value="">{t("Auto (primary discrete GPU)")}</option>
              {hardware.all_gpus.map((g, i) => (
                <option key={`${g.name}-${i}`} value={g.name}>
                  {g.name} ({g.vram_gb_label})
                </option>
              ))}
            </select>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Auto-Warm Shaders on New Builds (Recommended)")}</span>
              <span className="flat-row-sub">
                {t("On by default. Runs a one-time shader & used-pipeline warmup whenever you install or update MiniXS so models, terrain, and cutscenes load cleanly (repeat launches on the same build start in ~25s).")}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.auto_preload_first_run}
                onChange={(e) => patch({ auto_preload_first_run: e.target.checked })}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Preload Shaders Before Launch")}</span>
              <span className="flat-row-sub">
                {t("Passes ")}<span className="mono">--preload</span> {t(" directly to the runtime on every launch (not needed when Auto-Warm Shaders on New Builds above is enabled).")}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.preload_before_launch}
                onChange={(e) => patch({ preload_before_launch: e.target.checked })}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Auto-Install Launcher Updates on Startup")}</span>
              <span className="flat-row-sub">
                {t("Launcher always checks for updates automatically at startup and in the background; enable this to download and restart automatically without clicking Update.")}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={autoUpdateLauncher}
                onChange={(e) => onToggleAutoUpdateLauncher(e.target.checked)}
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Auto-Send Sanitized Reports After Runs (Opt-In)")}</span>
              <span className="flat-row-sub">
                {t("Off by default. Requires a custom Report Endpoint URL below — automatically POSTs the sanitized JSON report (hardware, build SHA, settings, FPS/VRAM/timings, crash line, and 200 KiB log tail) right after a run exits.")}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={autoSendReports}
                disabled={!autoSendReports && !reportEndpointUrl?.trim()}
                onChange={(e) =>
                  onUpdateReportPreferences(e.target.checked, reportEndpointUrl)
                }
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row" style={{ alignItems: "flex-start" }}>
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Report Endpoint URL (Optional Override)")}</span>
              <span className="flat-row-sub">
                {t("HTTPS intake URL for one-click Send Report and opt-in auto-send (no secrets or GitHub tokens are ever stored in the launcher).")}
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              <input
                type="url"
                className="input mono"
                style={{ width: 260 }}
                placeholder="https://reports.example.workers.dev/submit"
                value={endpointDraft}
                onChange={(e) => setEndpointDraft(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() =>
                  onUpdateReportPreferences(
                    autoSendReports,
                    endpointDraft.trim() || null
                  )
                }
              >
                {t("Save")}
              </button>
              {reportEndpointUrl && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEndpointDraft("");
                    onUpdateReportPreferences(autoSendReports, null);
                  }}
                >
                  {t("Clear")}
                </button>
              )}
            </div>
          </div>

          <div className="flat-row" style={{ alignItems: "flex-start" }}>
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Fallback Release Feed URL (Optional)")}</span>
              <span className="flat-row-sub">
                {t("Forgejo/Codeberg REST Releases API or static ")}<span className="mono">releases.json</span> {t(" mirror used automatically if GitHub returns 404/451.")}
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              <input
                type="url"
                className="input mono"
                style={{ width: 260 }}
                placeholder="https://codeberg.org/api/v1/repos/.../releases"
                value={feedDraft}
                onChange={(e) => setFeedDraft(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() => onUpdateReleaseFeedUrl(feedDraft.trim() || null)}
              >
                {t("Save")}
              </button>
              {releaseFeedUrl && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setFeedDraft("");
                    onUpdateReleaseFeedUrl(null);
                  }}
                >
                  {t("Clear")}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Privacy: Separate Active-User Presence & Anonymous Telemetry Toggles */}
      <section className="section-block">
        <div className="section-heading">
          <span>{t("Active-User Presence & Anonymous Telemetry (Opt-In)")}</span>
          <span className="mono" style={{ fontWeight: 400 }}>
            {t("Zero IP · Zero PII · Selected options remembered across updates")}
          </span>
        </div>
        <div className="flat-list">
          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Active User Presence (Online Count Only)")}</span>
              <span className="flat-row-sub">
                {t("Counts this install as active without sending hardware specs, MiniXS version, or settings (sends only random install_id, event, and launcher_version).")}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={presenceOptIn}
                onChange={(e) =>
                  onUpdateTelemetryPreferences(
                    e.target.checked,
                    telemetryOptIn,
                    telemetryEndpointUrl
                  )
                }
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">
                {t("Anonymous Build, Hardware & Session Performance Telemetry")}
              </span>
              <span className="flat-row-sub">
                {t("Shares zero-PII GPU, VRAM, CPU, RAM, OS, driver, MiniXS build, preset, and post-session summary metrics (duration, avg/min/max FPS, frametime, peak VRAM/RAM, exit/DRED/crash counts, and on crashes only a sanitized crash bucket + module/code signature). Never includes IPs, logs, usernames, paths, or screenshots.")}
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={telemetryOptIn}
                onChange={(e) =>
                  onUpdateTelemetryPreferences(
                    presenceOptIn,
                    e.target.checked,
                    telemetryEndpointUrl
                  )
                }
              />
              <span className="switch-track"><span className="switch-thumb" /></span>
            </label>
          </div>

          <div className="flat-row">
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Performance Log Sharing (5m+ Runs & Crashes)")}</span>
              <span className="flat-row-sub">
                {t("Optionally share a redacted diagnostic log slice (max 190 KB, no usernames or file paths) after runs of 5+ minutes or crashes to help improve MiniXS FPS and stability.")}
              </span>
            </div>
            <div className="seg">
              {(
                [
                  ["ask", "Ask"],
                  ["always", "Always (5m+)"],
                  ["never", "Don't Ask"],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  className={
                    (perfLogShareMode === "always" || perfLogShareMode === "never"
                      ? perfLogShareMode
                      : "ask") === mode
                      ? "active"
                      : ""
                  }
                  onClick={() => onUpdatePerfLogShareMode(mode)}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          </div>

          <div className="flat-row" style={{ alignItems: "flex-start" }}>
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Anonymous Install ID")}</span>
              <span className="flat-row-sub mono">{telemetryInstallId || "Not generated"}</span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              <button
                type="button"
                className="btn"
                onClick={() => setTelemetryPreviewOpen((v) => !v)}
              >
                {telemetryPreviewOpen ? t("Hide JSON Preview") : t("Preview Payload")}
              </button>
              <button type="button" className="btn" onClick={onResetTelemetryId}>
                {t("Reset Anonymous ID")}
              </button>
            </div>
          </div>

          {telemetryPreviewOpen && telemetryPreview && (
            <div style={{ padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
              <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginBottom: 6 }}>
                {telemetryOptIn
                  ? t("Exact JSON sent when Anonymous Build & Hardware Telemetry is enabled:")
                  : presenceOptIn
                  ? t("Exact JSON sent when Active User Presence (only) is enabled:")
                  : t("Both toggles are currently off — nothing is sent. Below is the exact JSON if enabled:")}
              </div>
              <pre
                className="mono"
                style={{
                  margin: 0,
                  padding: "10px 12px",
                  fontSize: 11.5,
                  borderRadius: 5,
                  background: "var(--bg-console)",
                  color: "#cbd5e1",
                  border: "1px solid var(--border)",
                  overflowX: "auto",
                  userSelect: "text",
                }}
              >
                {telemetryOptIn
                  ? telemetryPreview.telemetry_payload_json
                  : telemetryPreview.presence_payload_json}
              </pre>
            </div>
          )}

          <div className="flat-row" style={{ alignItems: "flex-start" }}>
            <div className="flat-row-main">
              <span className="flat-row-title">{t("Telemetry Endpoint URL (Optional Override)")}</span>
              <span className="flat-row-sub">
                {t("Telemetry & QA API base URL (default:")}{" "}
                <span className="mono">https://api.minixs.dev</span>{t("). Leave empty to use the built-in default.")}
              </span>
            </div>
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
              <input
                type="url"
                className="input mono"
                style={{ width: 260 }}
                placeholder="https://api.minixs.dev"
                value={telemetryEndpointDraft}
                onChange={(e) => setTelemetryEndpointDraft(e.target.value)}
              />
              <button
                type="button"
                className="btn"
                onClick={() =>
                  onUpdateTelemetryPreferences(
                    presenceOptIn,
                    telemetryOptIn,
                    telemetryEndpointDraft.trim() || null
                  )
                }
              >
                {t("Save")}
              </button>
              {telemetryEndpointUrl && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setTelemetryEndpointDraft("");
                    onUpdateTelemetryPreferences(presenceOptIn, telemetryOptIn, null);
                  }}
                >
                  {t("Clear")}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Collapsible Advanced Switches */}
      <section className="section-block">
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            background: "transparent",
            border: "none",
            borderTop: "1px solid var(--border)",
            padding: "12px 0 4px",
            color: "var(--text-primary)",
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            {advancedOpen ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            <span>{t("Advanced Environment Overrides (VICTORY_* / LARP_* / MINIVI_*)")}</span>
          </span>
          <span className="mono" style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 400 }}>
            {settings.extra_vars.filter((v) => v.enabled).length} {t(" active")}
          </span>
        </button>

        {advancedOpen && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 6 }}>
            <div className="flat-list">
              <div className="flat-row">
                <div className="flat-row-main">
                  <span className="flat-row-title">
                    {t("Shader Compile Threads (")}<span className="mono">LARP_PRELOAD_THREADS</span>)
                  </span>
                  <span className="flat-row-sub">
                    {t("Omitted on Auto (recommended). Helpful on 16-core/32-thread CPUs (e.g. 7950X) with 32–64 GB RAM for faster shader warmup.")}
                  </span>
                </div>
                <select
                  aria-label={t("Shader compile threads")}
                  className="select"
                  value={
                    settings.preload_threads === "low" ||
                    settings.preload_threads === "medium" ||
                    settings.preload_threads === "high" ||
                    settings.preload_threads === "max"
                      ? settings.preload_threads
                      : "auto"
                  }
                  onChange={(e) => patch({ preload_threads: e.target.value })}
                >
                  <option value="auto">{t("Auto (Recommended)")}</option>
                  <option value="low">{t("Low")}</option>
                  <option value="medium">{t("Medium")}</option>
                  <option value="high">{t("High")}</option>
                  <option value="max">{t("Max (32+ GB RAM)")}</option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 12.5, color: "var(--text-secondary)" }}>
                {t("Switch prefix")}
              </span>
              <select
                className="select mono"
                value={settings.env_prefix}
                onChange={(e) => patch({ env_prefix: e.target.value })}
              >
                <option value="auto">{t("Auto-detect")}</option>
                <option value="VICTORY_">VICTORY_*</option>
                <option value="MINIVI_">MINIVI_*</option>
              </select>
            </div>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {QUICK_OVERRIDES.filter((q) => !q.v2Only || isV2Build).map((q) => (
                <button
                  key={q.key}
                  type="button"
                  className="btn"
                  title={q.title ?? `Adds ${q.key}=${q.value}`}
                  onClick={() => addOverride(q.key, q.value)}
                >
                  + {t(q.label)}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 3, flex: 2 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 500 }}>
                  {t("Key (pasting KEY=VALUE auto-splits)")}
                </span>
                <input
                  type="text"
                  className="input mono"
                  value={newKey}
                  onChange={(e) => handleKeyInputChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addOverride(newKey, newVal);
                    }
                  }}
                  placeholder={isV2Build ? "LARP_STREAM_BUDGET" : "VICTORY_WAVE_WIDE"}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 3, flex: 1 }}>
                <span style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 500 }}>
                  {t("Value")}
                </span>
                <input
                  type="text"
                  className="input mono"
                  value={newVal}
                  onChange={(e) => setNewVal(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addOverride(newKey, newVal);
                    }
                  }}
                  placeholder={t("0 or 1")}
                />
              </label>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => addOverride(newKey, newVal)}
              >
                {t("Add")}
              </button>
            </div>

            {settings.extra_vars.length > 0 && (
              <div className="flat-list">
                {settings.extra_vars.map((ov, i) => (
                  <div key={`${ov.key}-${i}`} className="flat-row">
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={ov.enabled}
                        onChange={() =>
                          patch({
                            extra_vars: settings.extra_vars.map((v, idx) =>
                              idx === i ? { ...v, enabled: !v.enabled } : v
                            ),
                          })
                        }
                      />
                      <span className="mono" style={{ fontSize: 12.5 }}>
                        {ov.key}={ov.value}
                      </span>
                      {isV2Build && isV1OnlyOverrideKey(ov.key) && (
                        <span
                          className="lab-badge warn"
                          title={t("This flag is ignored by MiniXS v2.0 (larp)")}
                        >
                          {t("v1 only")}
                        </span>
                      )}
                    </label>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() =>
                        patch({ extra_vars: settings.extra_vars.filter((_, idx) => idx !== i) })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
              <code
                className="mono"
                style={{
                  flex: 1,
                  fontSize: 11.5,
                  padding: "7px 9px",
                  background: "var(--bg-console)",
                  color: "#cbd5e1",
                  borderRadius: 4,
                  border: "1px solid var(--border)",
                  overflowX: "auto",
                  whiteSpace: "nowrap",
                  userSelect: "text",
                }}
              >
                {cliPreview}
              </code>
              <button type="button" className="btn" onClick={() => onCopyCommand(cliPreview)}>
                {t("Copy CLI")}
              </button>
            </div>

            <div className="flat-list">
              <div className="flat-row">
                <div className="flat-row-main">
                  <span className="flat-row-title">{t("Full Offline Preload (Slow, 1–2h)")}</span>
                  <span className="flat-row-sub">
                    {t("Runs exhaustive ")}<span className="mono">MiniXS.exe preload</span> {t(" across all 88,000+ pipelines. Only needed for full offline caching — normal Play warmup uses fast ")}<span className="mono">{t("shaders")}</span> +{" "}
                    <span className="mono">warm --used</span> {t(" (~4 min).")}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn"
                  disabled={fullPreloadDisabled}
                  onClick={onRunFullOfflinePreload}
                >
                  {t("Full Offline Preload (Slow, 1–2h)")}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
