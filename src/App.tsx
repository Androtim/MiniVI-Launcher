import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Gamepad2,
  Keyboard,
  X,
} from "lucide-react";

import { api } from "./api/tauri";
import { t, tn, useLocale } from "./i18n";
import {
  filterVisibleMiniViReleases,
  findNewerStableMiniViRelease,
  pickRecommendedStableRelease,
} from "./utils/updates";
import { FaqModal } from "./components/FaqModal";
import { LabRunsView } from "./components/LabRunsView";
import { LogsReportView } from "./components/LogsReportView";
import { ModsView } from "./components/ModsView";
import { PlayView } from "./components/PlayView";
import { SavesView } from "./components/SavesView";
import { SettingsView } from "./components/SettingsView";
import { SetupView } from "./components/SetupView";
import { Sidebar } from "./components/Sidebar";
import { TesterFeedbackView } from "./components/TesterFeedbackView";
import { UpdaterSplashCard, mapProgressToSplashProps } from "./components/UpdaterSplash";
import { WhatsNewModal, type WhatsNewTab } from "./components/WhatsNewModal";
import {
  PerfLogShareModal,
  type PerfLogShareTarget,
} from "./components/PerfLogShareModal";
import type {
  BootstrapState,
  LabRunReadyEvent,
  LabRunRecord,
  LauncherAdvisories,
  LauncherUpdateInfo,
  LauncherUpdateProgress,
  LaunchSettings,
  LogAnalysis,
  MiniViReleaseInfo,
  ModsState,
  NavTab,
  PerfLogPromptCandidate,
  PlayLogTimeSeries,
  PresentMonRecordingState,
  PresentMonStatus,
  ReportPreview,
  SaveBackupInfo,
  ScreenshotInfo,
  SourceBuildProgress,
  SourceCommitInfo,
  TelemetryPreview,
} from "./types/launcher";

export default function App() {
  // Re-render the whole tree when the UI language changes.
  useLocale();
  const [state, setState] = useState<BootstrapState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>("play");

  const [releases, setReleases] = useState<MiniViReleaseInfo[]>([]);
  const [saveBackups, setSaveBackups] = useState<SaveBackupInfo[]>([]);
  const [saveBackupBusy, setSaveBackupBusy] = useState(false);
  const [releasesLoading, setReleasesLoading] = useState(false);
  const [releasesError, setReleasesError] = useState<string | null>(null);

  const [commits, setCommits] = useState<SourceCommitInfo[]>([]);
  const [commitsLoading, setCommitsLoading] = useState(false);
  const [commitsError, setCommitsError] = useState<string | null>(null);
  const [buildProgress, setBuildProgress] = useState<SourceBuildProgress | null>(null);
  const [installingReleaseTag, setInstallingReleaseTag] = useState<string | null>(null);
  const [launcherUpdate, setLauncherUpdate] = useState<LauncherUpdateInfo | null>(null);
  const [latestLauncherRelease, setLatestLauncherRelease] = useState<LauncherUpdateInfo | null>(null);
  const [whatsNewTab, setWhatsNewTab] = useState<WhatsNewTab | null>(null);
  const [faqOpen, setFaqOpen] = useState(false);
  const [advisories, setAdvisories] = useState<LauncherAdvisories | null>(null);
  const [launcherUpdateProgress, setLauncherUpdateProgress] =
    useState<LauncherUpdateProgress | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const selfUpdateLockRef = useRef(false);
  const lastUpdateCheckRef = useRef(0);
  const notifiedVersionRef = useRef<string | null>(null);
  const [splashState, setSplashState] = useState<"visible" | "fading" | "gone">("visible");

  useEffect(() => {
    autoSendReportsRef.current = Boolean(
      state?.config.auto_send_reports && state?.config.report_endpoint_url?.trim()
    );
  }, [state?.config.auto_send_reports, state?.config.report_endpoint_url]);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashState("fading"), 650);
    const doneTimer = setTimeout(() => setSplashState("gone"), 1150);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const [selectedLogPath, setSelectedLogPath] = useState<string>("");
  const [selectedLogContent, setSelectedLogContent] = useState<string>("");
  const [logAnalysis, setLogAnalysis] = useState<LogAnalysis | null>(null);
  const [logViewMode, setLogViewMode] = useState<"analytics" | "raw">("raw");
  const [playLogTimeseries, setPlayLogTimeseries] = useState<PlayLogTimeSeries | null>(null);
  const [loadingTimeseries, setLoadingTimeseries] = useState(false);
  const [timeseriesError, setTimeseriesError] = useState<string | null>(null);
  const [compareLogPath, setCompareLogPath] = useState<string>("");
  const [compareSeries, setCompareSeries] = useState<PlayLogTimeSeries | null>(null);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [reportPreview, setReportPreview] = useState<ReportPreview | null>(null);
  const [screenshots, setScreenshots] = useState<ScreenshotInfo[]>([]);
  const [capturingScreenshot, setCapturingScreenshot] = useState(false);
  const [sendingReport, setSendingReport] = useState(false);
  const autoSendReportsRef = useRef(false);

  const [toast, setToast] = useState<{ message: string; tone: "info" | "error" } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [claimedApproval, setClaimedApproval] = useState<{
    key: string;
    testerName: string;
  } | null>(null);
  const [copiedClaimKind, setCopiedClaimKind] = useState<"verify" | "key" | null>(null);
  const claimInFlightRef = useRef(false);
  const startupClaimCheckedRef = useRef(false);
  const [gameFolderError, setGameFolderError] = useState<string | null>(null);
  const [seriesXrtOffModalOpen, setSeriesXrtOffModalOpen] = useState(false);
  const [seriesXrtModalBusy, setSeriesXrtModalBusy] = useState(false);
  const [guardrailModal, setGuardrailModal] = useState<null | "vram6gb" | "fsr720p">(null);
  const [guardrailBusy, setGuardrailBusy] = useState(false);
  const [autoTuning, setAutoTuning] = useState(false);
  const [savingInputMode, setSavingInputMode] = useState(false);

  const [labRuns, setLabRuns] = useState<LabRunRecord[]>([]);
  const [focusedLabRunId, setFocusedLabRunId] = useState<string | null>(null);
  const [modsState, setModsState] = useState<ModsState | null>(null);
  const [modsBusy, setModsBusy] = useState(false);
  const [autoOpenTesterApp, setAutoOpenTesterApp] = useState(false);
  const [labRunReady, setLabRunReady] = useState<LabRunReadyEvent | null>(null);
  const [presentMonStatus, setPresentMonStatus] = useState<PresentMonStatus | null>(null);
  const [presentMonRecording, setPresentMonRecording] = useState<PresentMonRecordingState>({
    active: false,
    run_id: null,
    started_at_unix: null,
    note: null,
  });
  const [togglingPresentMon, setTogglingPresentMon] = useState(false);
  const [installingPresentMon, setInstallingPresentMon] = useState(false);
  const [telemetryPreview, setTelemetryPreview] = useState<TelemetryPreview | null>(null);
  const [onlineCount, setOnlineCount] = useState<number | null>(null);
  const [refreshingOnline, setRefreshingOnline] = useState(false);
  const lastOnlineFetchRef = useRef(0);
  const [consentPresence, setConsentPresence] = useState(false);
  const [consentTelemetry, setConsentTelemetry] = useState(false);
  const [consentPreviewOpen, setConsentPreviewOpen] = useState(false);
  const [savingConsent, setSavingConsent] = useState(false);
  const consentInitializedRef = useRef(false);
  const [perfLogShareTarget, setPerfLogShareTarget] = useState<PerfLogShareTarget | null>(null);
  const [perfLogShareError, setPerfLogShareError] = useState<string | null>(null);
  const [lastPerfCandidate, setLastPerfCandidate] = useState<PerfLogPromptCandidate | null>(null);
  const [liveSessionUploaded, setLiveSessionUploaded] = useState(false);
  const [sharingPerfLog, setSharingPerfLog] = useState(false);
  const perfLogShareLockRef = useRef(false);
  const [uploadedLogKeys, setUploadedLogKeys] = useState<Set<string>>(() => new Set());
  const uploadedLogKeysRef = useRef<Set<string>>(new Set());

  const markLogKeyUploaded = useCallback((...keys: (string | null | undefined)[]) => {
    const clean = keys
      .map((k) => {
        if (!k?.trim()) return "";
        const base = k.trim().split(/[\\/]/).pop() ?? k.trim();
        return base.toLowerCase();
      })
      .filter(Boolean);
    if (clean.length === 0) return;
    setUploadedLogKeys((prev) => {
      const next = new Set(prev);
      for (const k of clean) next.add(k);
      uploadedLogKeysRef.current = next;
      return next;
    });
  }, []);

  const showToast = useCallback((msg: string, tone: "info" | "error" = "info") => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message: msg, tone });
    toastTimerRef.current = window.setTimeout(
      () => {
        setToast((prev) => (prev?.message === msg ? null : prev));
        toastTimerRef.current = null;
      },
      tone === "error" ? 7500 : 4200
    );
  }, []);

  const refreshLabRuns = useCallback(async () => {
    try {
      const list = await api.listLabRuns();
      setLabRuns(list);
    } catch {
      // Non-fatal
    }
  }, []);

  const refreshPresentMonStatus = useCallback(async () => {
    try {
      const status = await api.getPresentmonStatus();
      setPresentMonStatus(status);
    } catch {
      // Non-fatal
    }
  }, []);

  const refreshTelemetryPreview = useCallback(async () => {
    try {
      const preview = await api.getTelemetryPreview();
      setTelemetryPreview(preview);
    } catch {
      // Non-fatal
    }
  }, []);

  const refreshOnlineCount = useCallback(async (manual = false) => {
    const now = Date.now();
    if (!manual && now - lastOnlineFetchRef.current < 60 * 1000) {
      return;
    }
    lastOnlineFetchRef.current = now;
    if (manual) setRefreshingOnline(true);
    try {
      const count = await api.getOnlineCount();
      if (typeof count === "number") {
        setOnlineCount(count);
      }
    } catch {
      // Non-fatal / offline
    } finally {
      if (manual) setRefreshingOnline(false);
    }
  }, []);

  const refreshReleases = useCallback(async (force = false) => {
    setReleasesLoading(true);
    setReleasesError(null);
    try {
      const list = await api.fetchReleases(force);
      setReleases(list);
    } catch (e) {
      setReleasesError(String(e));
    } finally {
      setReleasesLoading(false);
    }
  }, []);

  const refreshCommits = useCallback(async (force = false) => {
    setCommitsLoading(true);
    setCommitsError(null);
    try {
      const list = await api.fetchSourceCommits(force);
      setCommits(list);
    } catch (e) {
      setCommitsError(String(e));
    } finally {
      setCommitsLoading(false);
    }
  }, []);

  const refreshReportPreview = useCallback(async () => {
    try {
      const preview = await api.getReportPreview();
      setReportPreview(preview);
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    let active = true;
    const unlisteners: (() => void)[] = [];

    const refreshAdvisories = (force = false) => {
      api
        .fetchAdvisories(force)
        .then((adv) => {
          if (active) setAdvisories(adv);
        })
        .catch(() => {});
    };

    const silentCheckForUpdate = async (
      allowAutoInstall: boolean,
      autoInstallEnabled: boolean,
      forceRevalidate = false
    ) => {
      refreshAdvisories(forceRevalidate);
      if (selfUpdateLockRef.current) return;
      lastUpdateCheckRef.current = Date.now();
      try {
        const u = await api.checkSelfUpdate(forceRevalidate);
        if (!active) return;
        if (u) setLatestLauncherRelease(u);
        if (u?.update_available) {
          setLauncherUpdate(u);
          if (allowAutoInstall && autoInstallEnabled && u.can_auto_update && !selfUpdateLockRef.current) {
            selfUpdateLockRef.current = true;
            setLauncherUpdateProgress({
              stage: "downloading",
              percent: 2,
              message: t("Auto-updating to v{version}...", { version: u.latest_version }),
            });
            try {
              await api.installSelfUpdate(u);
            } catch (e) {
              selfUpdateLockRef.current = false;
              setLauncherUpdateProgress(null);
              showToast(t("Auto-update failed: {error}", { error: String(e) }));
            }
          } else if (notifiedVersionRef.current !== u.latest_version) {
            notifiedVersionRef.current = u.latest_version;
            showToast(t("MiniXS Launcher v{version} is available.", { version: u.latest_version }));
          }
        } else {
          setLauncherUpdate(null);
        }
      } catch {
        // Non-fatal background check
      }
    };

    (async () => {
      let autoUpdateEnabled = false;
      let relaunchedAfterUpdate = false;
      let isIdle = true;
      try {
        const boot = await api.getBootstrapState();
        if (!active) return;
        const bootPreload = boot.preload_progress
          ? {
              ...boot.preload_progress,
              started_at_ms:
                boot.preload_progress.started_at_ms && boot.preload_progress.started_at_ms > 0
                  ? boot.preload_progress.started_at_ms
                  : Date.now() - Math.max(0, boot.preload_progress.elapsed_secs) * 1000,
            }
          : null;
        setState({ ...boot, preload_progress: bootPreload });
        if (boot.presentmon_recording) {
          setPresentMonRecording(boot.presentmon_recording);
        }
        autoUpdateEnabled = boot.config.auto_update_launcher;
        relaunchedAfterUpdate = boot.relaunched_after_update;
        isIdle =
          boot.process_status.phase !== "running" &&
          boot.process_status.phase !== "preloading" &&
          boot.process_status.phase !== "helper_running";
        if (boot.initial_tab) {
          setActiveTab(boot.initial_tab);
        }
        document.documentElement.setAttribute(
          "data-theme",
          boot.config.theme === "light" ? "light" : "dark"
        );
        if (boot.relaunched_after_update) {
          showToast(t("Updated to MiniXS Launcher v{version}.", { version: boot.launcher_version }));
        }
      } catch (e) {
        if (active) setLoadError(String(e));
      }

      // When auto-update is enabled, the compact startup updater window already checked & installed
      // before revealing main; still fetch cached release notes for What's New without installing.
      if (autoUpdateEnabled || relaunchedAfterUpdate) {
        refreshAdvisories(true);
        api
          .checkSelfUpdate(false)
          .then((u) => {
            if (active && u) setLatestLauncherRelease(u);
          })
          .catch(() => {});
      } else {
        silentCheckForUpdate(isIdle, false, true);
      }

      unlisteners.push(
        await api.onProcessLog((line) => {
          setState((prev) => {
            if (!prev) return prev;
            const nextLogs = [...prev.session_logs, line];
            if (nextLogs.length > 5000) nextLogs.splice(0, nextLogs.length - 5000);
            return { ...prev, session_logs: nextLogs };
          });
        })
      );

      unlisteners.push(
        await api.onProcessStatus((status) => {
          setState((prev) => (prev ? { ...prev, process_status: status } : prev));
          if (
            status.phase === "exited_ok" ||
            status.phase === "exited_with_error" ||
            status.phase === "idle"
          ) {
            setPresentMonRecording({
              active: false,
              run_id: null,
              started_at_unix: null,
              note: null,
            });
          }
          if (status.phase === "exited_ok" || status.phase === "exited_with_error") {
            api
              .refreshPreflight()
              .then((preflight) =>
                setState((prev) => (prev ? { ...prev, preflight } : prev))
              )
              .catch(() => {});
            api
              .listLogs()
              .then((victory_logs) =>
                setState((prev) => (prev ? { ...prev, victory_logs } : prev))
              )
              .catch(() => {});

            // Opt-in automatic sanitized report submission after gameplay runs exit
            const isHelper =
              status.task_label.includes("get-") ||
              status.task_label.includes("preload") ||
              status.task_label.toLowerCase().includes("warm");
            if (autoSendReportsRef.current && !isHelper) {
              const trigger =
                status.phase === "exited_with_error" ? "auto_crash" : "auto_exit";
              api
                .sendReport(trigger)
                .then((res) => {
                  showToast(res.message || t("Sanitized report sent automatically."));
                })
                .catch((e) => {
                  showToast(t("Auto-send report skipped: {error}", { error: String(e) }));
                });
            }
          }
        })
      );

      unlisteners.push(
        await api.onSourceBuildProgress((ev) => {
          setBuildProgress(ev);
          if (ev.stage === "complete" || ev.stage === "error") {
            setTimeout(() => setBuildProgress(null), 3000);
          }
        })
      );

      unlisteners.push(
        await api.onLauncherUpdateProgress((ev) => {
          setLauncherUpdateProgress(ev);
          if (ev.stage === "error") {
            setTimeout(() => setLauncherUpdateProgress(null), 4000);
          }
        })
      );

      unlisteners.push(
        await api.onPreloadProgress((ev) => {
          setState((prev) => {
            if (!prev) return prev;
            if (!ev) return { ...prev, preload_progress: null };
            const started_at_ms =
              ev.started_at_ms && ev.started_at_ms > 0
                ? ev.started_at_ms
                : prev.preload_progress?.started_at_ms && prev.preload_progress.started_at_ms > 0
                ? prev.preload_progress.started_at_ms
                : Date.now() - Math.max(0, ev.elapsed_secs) * 1000;
            return { ...prev, preload_progress: { ...ev, started_at_ms } };
          });
        })
      );

      unlisteners.push(
        await api.onScreenshotCaptured((shot) => {
          showToast(t("Saved screenshot: {name} ({width}x{height})", { name: shot.name, width: shot.width, height: shot.height }));
          api
            .listSessionScreenshots()
            .then(setScreenshots)
            .catch(() => {});
        })
      );

      unlisteners.push(
        await api.onLabRunsUpdated(() => {
          refreshLabRuns();
        })
      );

      unlisteners.push(
        await api.onPresentmonStatus((ev) => {
          refreshPresentMonStatus();
          if (ev.state === "recording" || ev.state === "started") {
            setPresentMonRecording({
              active: true,
              run_id: ev.run_id || null,
              started_at_unix:
                ev.started_at_unix ?? Math.floor(Date.now() / 1000),
              note: ev.note || null,
            });
            if (ev.note) showToast(ev.note);
          } else {
            setPresentMonRecording({
              active: false,
              run_id: null,
              started_at_unix: null,
              note: ev.note || null,
            });
            if (
              (ev.state === "skipped" || ev.state === "attached" || ev.state === "stopped") &&
              ev.note
            ) {
              showToast(ev.note, ev.state === "skipped" ? "error" : "info");
            }
          }
        })
      );

      unlisteners.push(
        await api.onLabRunReady((ev) => {
          setLabRunReady(ev);
          refreshLabRuns();
        })
      );

      unlisteners.push(
        await api.onOnlineCountUpdated((count) => {
          if (typeof count === "number") {
            setOnlineCount(count);
          }
        })
      );

      unlisteners.push(
        await api.onPerfLogPrompt((candidate) => {
          setLastPerfCandidate(candidate);
          setLiveSessionUploaded(false);
          const candKey = candidate.log_path?.trim()
            ? candidate.log_path.trim().split(/[\\/]/).pop()?.toLowerCase() ?? ""
            : candidate.lab_run_id?.toLowerCase() ?? "";
          if (candKey && uploadedLogKeysRef.current.has(candKey)) {
            return;
          }
          setPerfLogShareError(null);
          setPerfLogShareTarget({
            mode: "prompt",
            candidate,
            logPath: candidate.log_path,
            labRunId: candidate.lab_run_id,
          });
        })
      );

      unlisteners.push(
        await api.onPerfLogShared((res) => {
          if (res.log_key) {
            markLogKeyUploaded(res.log_key);
            if (res.log_key.toLowerCase().startsWith("live-session")) {
              setLiveSessionUploaded(true);
            }
          }
          if (res.message) {
            showToast(res.message);
          }
        })
      );

      unlisteners.push(
        await api.onPerfLogShareError((errMsg) => {
          if (errMsg) {
            showToast(t("Could not auto-share performance log: {error}", { error: errMsg }), "error");
          }
        })
      );
    })();

    refreshReleases();
    refreshCommits();
    refreshLabRuns();
    refreshPresentMonStatus();
    refreshTelemetryPreview();
    refreshOnlineCount();
    api
      .listUploadedPerfLogs()
      .then((keys) => markLogKeyUploaded(...keys))
      .catch(() => {});
    api
      .listSessionScreenshots()
      .then(setScreenshots)
      .catch(() => {});

    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "1") setActiveTab("play");
      else if (e.key === "2") setActiveTab("setup");
      else if (e.key === "3") setActiveTab("settings");
      else if (e.key === "4") setActiveTab("mods");
      else if (e.key === "5") setActiveTab("saves");
      else if (e.key === "6") setActiveTab("lab");
      else if (e.key === "7") setActiveTab("logs");
      else if (e.key === "8") setActiveTab("tester");
    };
    window.addEventListener("keydown", onKeyDown);

    // Re-check launcher updates when refocusing (online count is updated automatically by Rust:
    // piggybacked on the 240s POST /ping heartbeat for opted-in users, or 300s visible fallback).
    const onWindowFocus = () => {
      if (Date.now() - lastUpdateCheckRef.current >= 2 * 60 * 1000) {
        silentCheckForUpdate(false, false);
      }
    };
    window.addEventListener("focus", onWindowFocus);
    const updatePollId = window.setInterval(() => {
      silentCheckForUpdate(false, false);
    }, 10 * 60 * 1000);

    return () => {
      active = false;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("focus", onWindowFocus);
      window.clearInterval(updatePollId);
      unlisteners.forEach((u) => u());
    };
  }, [
    refreshReleases,
    refreshCommits,
    refreshLabRuns,
    refreshPresentMonStatus,
    refreshTelemetryPreview,
    refreshOnlineCount,
    showToast,
  ]);

  useEffect(() => {
    if (!state || consentInitializedRef.current) return;
    consentInitializedRef.current = true;
    setConsentPresence(false);
    setConsentTelemetry(false);
  }, [state]);

  const checkAndAutoClaimTesterKey = useCallback(
    async (opts?: { manual?: boolean }) => {
      if (claimInFlightRef.current) return;
      claimInFlightRef.current = true;
      try {
        const res = await api.claimTesterKey();
        if (res.claim.ok && res.claim.claimed && res.claim.key && res.config) {
          const testerName =
            res.config.tester_name?.trim() || res.claim.tester_name?.trim() || t("Tester");
          setState((prev) => (prev ? { ...prev, config: res.config! } : prev));
          setClaimedApproval({ key: res.claim.key, testerName });
          setCopiedClaimKind(null);
          refreshReleases();
          showToast(t("Your tester access was approved and activated automatically!"));
        } else if (opts?.manual) {
          const st = (res.claim.status || "").toLowerCase();
          if (st === "pending") {
            showToast(t("Application is still pending review — check back soon!"));
          } else if (st === "already_verified") {
            showToast(t("Your tester key is already active."));
          } else {
            showToast(t("No approved tester key is ready to claim yet."));
          }
        }
      } catch {
        if (opts?.manual) {
          showToast(t("Could not reach the tester approval server right now."), "error");
        }
      } finally {
        claimInFlightRef.current = false;
      }
    },
    [refreshReleases, showToast]
  );

  // Zero-DM tester auto-claim: check once on launcher startup if no tester key is saved yet.
  useEffect(() => {
    if (!state || startupClaimCheckedRef.current) return;
    startupClaimCheckedRef.current = true;
    if (!state.config.tester_key?.trim()) {
      void checkAndAutoClaimTesterKey();
    }
  }, [state, checkAndAutoClaimTesterKey]);

  // Also check on-demand when opening the QA & Feedback tab while no tester key is saved yet.
  useEffect(() => {
    if (activeTab !== "tester" || !state) return;
    if (!state.config.tester_key?.trim()) {
      void checkAndAutoClaimTesterKey();
    }
  }, [activeTab, state?.config.tester_key, checkAndAutoClaimTesterKey]);

  useEffect(() => {
    if (!state) return;
    refreshTelemetryPreview();
  }, [
    state?.config.active_build_id,
    state?.config.active_profile_id,
    state?.config.launch_settings,
    state?.config.telemetry_install_id,
    state?.config.telemetry_endpoint_url,
    refreshTelemetryPreview,
  ]);

  useEffect(() => {
    if (!state) return;
    if (activeTab === "play" || activeTab === "saves" || activeTab === "settings") {
      api
        .listSaveBackups()
        .then(setSaveBackups)
        .catch(() => {});
    }
  }, [activeTab, Boolean(state)]);

  const refreshMods = useCallback(() => {
    api
      .listMods()
      .then(setModsState)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!state) return;
    if (activeTab === "play" || activeTab === "settings" || activeTab === "mods") {
      refreshMods();
    }
  }, [activeTab, Boolean(state), state?.config.active_build_id, refreshMods]);

  useEffect(() => {
    if (!state || activeTab !== "logs") return;
    refreshReportPreview();
    api
      .listSessionScreenshots()
      .then(setScreenshots)
      .catch(() => {});
    if (selectedLogPath === "") {
      const text = state.session_logs.map((l) => l.text).join("\n");
      api
        .analyzeCurrentLogs(text)
        .then(setLogAnalysis)
        .catch(() => {});
    }
  }, [activeTab, selectedLogPath, state?.session_logs.length, refreshReportPreview]);

  const handleFetchPublicQaFeed = useCallback(() => {
    return api.fetchPublicQaFeed();
  }, []);

  const handleFetchMyTesterReports = useCallback(() => {
    return api.fetchMyTesterReports();
  }, []);

  const handleListFeedbackLogChoices = useCallback(() => {
    return api.listFeedbackLogChoices();
  }, []);

  const handlePickLogFile = useCallback(() => {
    return api.pickLogFile();
  }, []);

  if (loadError) {
    return (
      <div style={{ padding: 28 }}>
        <h2>{t("MiniXS Launcher failed to initialize")}</h2>
        <p className="mono">{loadError}</p>
      </div>
    );
  }

  if (!state) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--text-secondary)",
        }}
      >
        {t("Initializing hardware probe...")}
      </div>
    );
  }

  const theme: "dark" | "light" = state.config.theme === "light" ? "light" : "dark";

  const handleToggleTheme = async () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    const config = await api.setTheme(next);
    setState((prev) => (prev ? { ...prev, config } : prev));
  };

  const handlePickTitleDir = async () => {
    const dir = await api.pickFolder(
      t("Select your Xbox/GDK game folder (the folder containing MicrosoftGame.config)")
    );
    if (!dir) return;
    try {
      const res = await api.setTitleDir(dir);
      setState((prev) =>
        prev ? { ...prev, config: res.config, preflight: res.preflight } : prev
      );
      if (res.preflight.title_dir_valid) {
        setGameFolderError(null);
        showToast(t("Game folder verified."));
      } else {
        const msg =
          t("No Xbox/GDK game executable was detected in that folder — make sure it contains MicrosoftGame.config, or try Pick Game .exe... instead.");
        setGameFolderError(msg);
        showToast(msg, "error");
      }
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : String(e);
      setGameFolderError(errMsg);
      showToast(errMsg, "error");
    }
  };

  const handlePickTitleExe = async () => {
    const exe = await api.pickTitleExe();
    if (!exe) return;
    try {
      const res = await api.setTitleExe(exe);
      setState((prev) =>
        prev ? { ...prev, config: res.config, preflight: res.preflight } : prev
      );
      if (res.preflight.title_dir_valid) {
        setGameFolderError(null);
        showToast(t("Game executable verified."));
      } else {
        const msg = t("Selected executable could not be verified as a game executable.");
        setGameFolderError(msg);
        showToast(msg, "error");
      }
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : String(e);
      setGameFolderError(errMsg);
      showToast(errMsg, "error");
    }
  };

  const handleAddLocalBuild = async () => {
    const file = await api.pickBuildExe();
    if (!file) return;
    try {
      const res = await api.addLocalBuild(file);
      setState((prev) =>
        prev ? { ...prev, config: res.config, preflight: res.preflight } : prev
      );
      showToast(t("Added local build."));
    } catch (e) {
      showToast(t("Could not register build: {error}", { error: String(e) }));
    }
  };

  const handleInstallRelease = async (release: MiniViReleaseInfo) => {
    setInstallingReleaseTag(release.tag_name);
    try {
      const res = await api.installRelease(release);
      setState((prev) =>
        prev ? { ...prev, config: res.config, preflight: res.preflight } : prev
      );
      showToast(t("Installed & switched to MiniXS {tag} (SHA-256 verified).", { tag: release.tag_name }));
    } catch (e) {
      setBuildProgress(null);
      showToast(t("Install failed: {error}", { error: String(e) }));
    } finally {
      setInstallingReleaseTag(null);
    }
  };

  const handleSelectBuild = async (buildId: string) => {
    try {
      const res = await api.selectActiveBuild(buildId);
      setState((prev) =>
        prev ? { ...prev, config: res.config, preflight: res.preflight } : prev
      );
    } catch (e) {
      showToast(t("Could not switch build: {error}", { error: String(e) }));
    }
  };

  const handleRemoveBuild = async (buildId: string) => {
    const target = state?.config.builds.find((b) => b.id === buildId) ?? null;
    try {
      const res = await api.removeBuild(buildId);
      setState((prev) =>
        prev ? { ...prev, config: res.config, preflight: res.preflight } : prev
      );
      showToast(
        target?.source === "github"
          ? t("Deleted {version} from disk.", { version: target.version })
          : t("Removed build from list.")
      );
    } catch (e) {
      showToast(t("Could not remove build: {error}", { error: String(e) }), "error");
    }
  };

  const handleSelectProfile = async (profileId: string) => {
    try {
      const config = await api.selectProfile(profileId);
      setState((prev) => (prev ? { ...prev, config } : prev));
    } catch (e) {
      showToast(t("Could not switch profile: {error}", { error: String(e) }));
    }
  };

  const handleCreateProfile = async (name: string, description: string) => {
    try {
      const config = await api.createProfile(name, description);
      setState((prev) => (prev ? { ...prev, config } : prev));
      showToast(t("Saved profile \"{name}\".", { name }));
    } catch (e) {
      showToast(t("Could not save profile: {error}", { error: String(e) }));
    }
  };

  const handleUpdateProfile = async (profileId: string, name?: string | null) => {
    try {
      const config = await api.updateProfile(profileId, name ?? null);
      setState((prev) => (prev ? { ...prev, config } : prev));
      const updated = config.profiles.find((p) => p.id === profileId);
      showToast(t("Updated profile \"{name}\".", { name: updated?.name ?? t("Custom") }));
    } catch (e) {
      showToast(t("Could not update profile: {error}", { error: String(e) }));
    }
  };

  const handleDeleteProfile = async (profileId: string) => {
    try {
      const config = await api.deleteProfile(profileId);
      setState((prev) => (prev ? { ...prev, config } : prev));
      showToast(t("Deleted profile."));
    } catch (e) {
      showToast(t("Could not delete profile: {error}", { error: String(e) }));
    }
  };

  const handleBuildFromSource = async (profile: "release" | "diag") => {
    try {
      const res = await api.buildFromSource(profile);
      const toolchain = await api.getToolchainStatus();
      setState((prev) =>
        prev ? { ...prev, config: res.config, preflight: res.preflight, toolchain } : prev
      );
      showToast(t("Built MiniXS from source."));
    } catch (e) {
      setBuildProgress(null);
      showToast(t("Build failed: {error}", { error: String(e) }));
    }
  };

  const handleRefreshToolchain = async () => {
    try {
      const toolchain = await api.getToolchainStatus();
      setState((prev) => (prev ? { ...prev, toolchain } : prev));
      showToast(toolchain.ready_to_build ? t("Toolchain ready.") : t("Missing build tools."));
    } catch (e) {
      showToast(t("Toolchain check failed: {error}", { error: String(e) }));
    }
  };

  const executeLaunchPlay = async () => {
    try {
      setLastPerfCandidate(null);
      setLiveSessionUploaded(false);
      await api.launchPlay();
      setState((prev) => {
        if (!prev) return prev;
        const activeBuild = prev.config.builds.find(
          (b) => b.id === prev.config.active_build_id
        );
        const ver = activeBuild?.version?.trim();
        if (!ver) return prev;
        const prevCount =
          prev.config.cold_launch_tracked_version === ver
            ? prev.config.cold_launch_count ?? 0
            : 0;
        const nextCount = prevCount + 1;
        return {
          ...prev,
          config: {
            ...prev.config,
            cold_launch_tracked_version: ver,
            cold_launch_count: nextCount,
            last_warmed_minivi_version:
              nextCount >= 2 ? ver : prev.config.last_warmed_minivi_version ?? null,
          },
        };
      });
    } catch (e) {
      showToast(t("Launch failed: {error}", { error: String(e) }));
    }
  };

  const isBuildAtLeastV201 = (version?: string | null): boolean => {
    const clean = (version ?? "").trim().replace(/^v/i, "").split(/[-+]/)[0] ?? "";
    const parts = clean.split(".").map((p) => Number.parseInt(p, 10));
    if (parts.length < 2 || !parts.every((n) => Number.isFinite(n))) return false;
    const major = parts[0] ?? 0;
    const minor = parts[1] ?? 0;
    const patch = parts[2] ?? 0;
    if (major >= 2000) return false; // legacy CalVer
    return major > 2 || (major === 2 && (minor > 0 || patch >= 1));
  };

  const handleLaunchPlay = async () => {
    if (state) {
      const s = state.config.launch_settings;
      const curBuild = state.config.builds.find(
        (b) => b.id === state.config.active_build_id
      );
      const effectiveRt =
        s.ray_tracing_mode === "hw"
          ? "hw"
          : s.ray_tracing_mode === "sw"
          ? "sw"
          : s.ray_tracing_mode === "off"
          ? "off"
          : s.ray_tracing
          ? "sw"
          : "off";
      const isRtOff =
        effectiveRt === "off" || (Boolean(state.preflight.is_v2_build) && effectiveRt === "sw");

      if (
        s.console_profile === "series-x" &&
        isRtOff &&
        !isBuildAtLeastV201(curBuild?.version)
      ) {
        setSeriesXrtOffModalOpen(true);
        return;
      }

      // Guardrail 1: incompatible 720p + FSR / FSR4 combo (+0x28f03e8 crash)
      const isPortWatchLab =
        state.config.active_profile_id === "portwatch-lab" ||
        state.config.active_profile_id === "portwatch-lab-rt";
      if (!isPortWatchLab) {
        const is720p =
          (s.console_profile === "series-s" && s.series_s_res === "720") ||
          (s.console_profile !== "series-s" && s.resolution === "720");
        const hasFsrOverride = s.extra_vars.some(
          (ov) =>
            ov.enabled &&
            /^(?:LARP|VICTORY|MINIVI)_UPSCALER$/i.test(ov.key.trim()) &&
            /^(?:fsr|6)/i.test(ov.value.trim())
        );
        if (is720p && (s.upscaler === "fsr" || hasFsrOverride)) {
          setGuardrailModal("fsr720p");
          return;
        }

        // Guardrail 2: 6 GB VRAM GPU with RT On or >1080p enabled
        const is6GbCard =
          state.hardware.gpu.vram_mb > 0 && state.hardware.gpu.vram_mb <= 6656;
        const isAbove1080p =
          (s.console_profile !== "series-s" &&
            ["1440", "4k", "1080to1440", "native"].includes(s.resolution)) ||
          (s.console_profile === "series-s" && ["1440", "4k"].includes(s.series_s_res));
        if (is6GbCard && (!isRtOff || isAbove1080p)) {
          setGuardrailModal("vram6gb");
          return;
        }
      }
    }
    await executeLaunchPlay();
  };

  const handleAutoTuneForPc = async () => {
    if (!state || autoTuning) return;
    setAutoTuning(true);
    try {
      const config = await api.autoTuneForPc();
      setState((prev) => (prev ? { ...prev, config } : prev));
      const s = config.launch_settings;
      const resLabel =
        s.console_profile === "series-s"
          ? `Series S ${s.series_s_res}p`
          : `Series X ${s.resolution === "native" ? t("Native") : s.resolution}`;
      const rtLabel = s.ray_tracing_mode === "hw" ? t("HW RT On") : t("RT Off");
      showToast(
        t("Auto-Tuned for {gpu}: {res}, {rt}, Auto Stream Budget.", {
          gpu: state.hardware.gpu.name,
          res: resLabel,
          rt: rtLabel,
        })
      );
    } catch (e) {
      showToast(t("Auto-Tune failed: {error}", { error: String(e) }), "error");
    } finally {
      setAutoTuning(false);
    }
  };

  const handleSeriesXModalSwitchSeriesS = async () => {
    if (!state || seriesXrtModalBusy) return;
    setSeriesXrtModalBusy(true);
    try {
      const nextSettings: LaunchSettings = {
        ...state.config.launch_settings,
        console_profile: "series-s",
        ray_tracing: false,
        ray_tracing_mode: "off",
      };
      const config = await api.saveLaunchSettings(nextSettings);
      setState((prev) => (prev ? { ...prev, config } : prev));
      setSeriesXrtOffModalOpen(false);
      showToast(t("Switched to Series S (RT Off) — launching MiniXS."));
      await executeLaunchPlay();
    } catch (e) {
      showToast(t("Could not switch profile: {error}", { error: String(e) }), "error");
    } finally {
      setSeriesXrtModalBusy(false);
    }
  };

  const handleSeriesXModalEnableHwRt = async () => {
    if (!state || seriesXrtModalBusy) return;
    setSeriesXrtModalBusy(true);
    try {
      const config =
        state.config.active_profile_id === "portwatch-lab"
          ? await api.selectProfile("portwatch-lab-rt")
          : await api.saveLaunchSettings({
              ...state.config.launch_settings,
              console_profile: "series-x",
              ray_tracing: true,
              ray_tracing_mode: "hw",
            });
      setState((prev) => (prev ? { ...prev, config } : prev));
      setSeriesXrtOffModalOpen(false);
      showToast(t("Enabled Hardware RT On (Series X) — launching MiniXS."));
      await executeLaunchPlay();
    } catch (e) {
      showToast(t("Could not enable Hardware RT: {error}", { error: String(e) }), "error");
    } finally {
      setSeriesXrtModalBusy(false);
    }
  };

  const handleSeriesXModalLaunchAnyway = async () => {
    setSeriesXrtOffModalOpen(false);
    await executeLaunchPlay();
  };

  const handleDismissColdLaunchNotice = async (version: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            config: {
              ...prev.config,
              last_warmed_minivi_version: version,
            },
          }
        : prev
    );
    try {
      const config = await api.dismissColdLaunchNotice(version);
      setState((prev) => (prev ? { ...prev, config } : prev));
    } catch {
      // Non-fatal
    }
  };

  const handleRunHelper = async (action: string) => {
    try {
      await api.runHelper(action);
      if (action === "nv-profile" || action === "nv-profile-1024" || action === "nv-profile-remove") {
        const preflight = await api.refreshPreflight();
        const activeExeName = activeBuild?.exe_path
          ? activeBuild.exe_path.split(/[\\/]/).pop() ?? "MiniXS.exe"
          : "MiniXS.exe";
        setState((prev) =>
          prev
            ? {
                ...prev,
                preflight,
                config: {
                  ...prev.config,
                  nv_shader_heap_applied_exe:
                    action === "nv-profile-remove" ? null : activeExeName,
                  nv_shader_heap_applied_mb:
                    action === "nv-profile-remove"
                      ? null
                      : action === "nv-profile-1024"
                      ? 1024
                      : 2048,
                },
              }
            : prev
        );
        showToast(
          action === "nv-profile"
            ? t("Applied 2048 MB NVIDIA Shader Heap profile for {exe}.", { exe: activeExeName })
            : action === "nv-profile-1024"
            ? t("Applied 1024 MB NVIDIA Shader Heap profile for {exe}.", { exe: activeExeName })
            : t("Reverted NVIDIA Shader Heap profile.")
        );
      } else {
        showToast(`Running ${action}...`);
      }
    } catch (e) {
      showToast(t("Could not run {action}: {error}", { action, error: String(e) }));
    }
  };

  const handleStopProcess = async () => {
    try {
      await api.stopProcess();
    } catch (e) {
      showToast(t("Could not stop process: {error}", { error: String(e) }));
    }
  };

  const handleSkipWarmup = async () => {
    try {
      await api.skipFirstRunWarmup();
      showToast(t("Skipping shader warmup — launching game now."));
    } catch (e) {
      showToast(t("Could not skip warmup: {error}", { error: String(e) }));
    }
  };

  const handleUpdateSettings = async (next: LaunchSettings) => {
    setState((prev) =>
      prev ? { ...prev, config: { ...prev.config, launch_settings: next } } : prev
    );
    try {
      const config = await api.saveLaunchSettings(next);
      setState((prev) => (prev ? { ...prev, config } : prev));
    } catch (e) {
      showToast(t("Could not save settings: {error}", { error: String(e) }));
    }
  };

  const handleResetRecommended = async () => {
    try {
      const config = await api.resetToRecommended();
      setState((prev) => (prev ? { ...prev, config } : prev));
      showToast(t("Reset to auto-detected settings."));
    } catch (e) {
      showToast(t("Reset failed: {error}", { error: String(e) }));
    }
  };

  const handleSelectLogSource = async (path: string, openCharts = true) => {
    setSelectedLogPath(path);
    if (path === "") {
      setSelectedLogContent("");
      setPlayLogTimeseries(null);
      setTimeseriesError(null);
      setCompareLogPath("");
      setCompareSeries(null);
      setLogViewMode("raw");
      return;
    }
    if (openCharts) {
      setLogViewMode("analytics");
    }
    if (compareLogPath === path) {
      setCompareLogPath("");
      setCompareSeries(null);
    }
    setLoadingTimeseries(true);
    setTimeseriesError(null);
    try {
      const [readRes, tsRes] = await Promise.allSettled([
        api.readVictoryLog(path),
        api.analyzePlayLogTimeseries(path),
      ]);
      if (readRes.status === "fulfilled") {
        setSelectedLogContent(readRes.value.content);
        setLogAnalysis(readRes.value.analysis);
      } else {
        showToast(t("Could not read log file: {error}", { error: readRes.reason }));
      }
      if (tsRes.status === "fulfilled") {
        setPlayLogTimeseries(tsRes.value);
      } else {
        setPlayLogTimeseries(null);
        setTimeseriesError(String(tsRes.reason));
      }
    } finally {
      setLoadingTimeseries(false);
    }
  };

  const handleSelectCompareLog = async (path: string) => {
    setCompareLogPath(path);
    if (!path) {
      setCompareSeries(null);
      return;
    }
    setLoadingCompare(true);
    try {
      const ts = await api.analyzePlayLogTimeseries(path);
      setCompareSeries(ts);
    } catch (e) {
      setCompareSeries(null);
      showToast(t("Could not parse comparison log: {error}", { error: String(e) }));
    } finally {
      setLoadingCompare(false);
    }
  };

  const handleOpenRunCharts = (logPath: string) => {
    setActiveTab("logs");
    void handleSelectLogSource(logPath, true);
  };

  const handleRefreshLogs = async () => {
    try {
      const victory_logs = await api.listLogs();
      setState((prev) => (prev ? { ...prev, victory_logs } : prev));
      if (selectedLogPath) {
        const [res, ts] = await Promise.all([
          api.readVictoryLog(selectedLogPath),
          api.analyzePlayLogTimeseries(selectedLogPath).catch(() => null),
        ]);
        setSelectedLogContent(res.content);
        setLogAnalysis(res.analysis);
        if (ts) setPlayLogTimeseries(ts);
      }
      await refreshReportPreview();
    } catch (e) {
      showToast(t("Could not refresh logs: {error}", { error: String(e) }));
    }
  };

  const handleExportZip = async () => {
    try {
      const res = await api.exportReportBundle();
      refreshReportPreview();
      showToast(t("Exported report ({count} files) and revealed in Explorer.", { count: res.included_files.length }));
    } catch (e) {
      showToast(t("Export failed: {error}", { error: String(e) }));
    }
  };

  const handleSendReport = async () => {
    if (sendingReport) return;
    setSendingReport(true);
    try {
      const res = await api.sendReport("manual");
      showToast(res.message || t("Sanitized report sent."));
      if (res.report_url) {
        await api.openExternalUrl(res.report_url).catch(() => {});
      }
    } catch (e) {
      showToast(t("Could not send report: {error}", { error: String(e) }));
    } finally {
      setSendingReport(false);
    }
  };

  const handleCopySummary = async () => {
    const preview = await api.getReportPreview();
    setReportPreview(preview);
    await navigator.clipboard.writeText(preview.markdown_summary);
    showToast(t("Sanitized summary copied to clipboard."));
  };

  const handleSubmitGithubIssue = async () => {
    try {
      const preview = await api.getReportPreview();
      setReportPreview(preview);
      await api.openExternalUrl(preview.github_issue_url);
    } catch (e) {
      showToast(t("Could not open GitHub: {error}", { error: String(e) }));
    }
  };

  const handleCheckSelfUpdate = async () => {
    setCheckingUpdate(true);
    api.fetchAdvisories(true).then(setAdvisories).catch(() => {});
    try {
      const info = await api.checkSelfUpdate(true);
      if (info) setLatestLauncherRelease(info);
      if (info?.update_available) {
        setLauncherUpdate(info);
        showToast(t("MiniXS Launcher v{version} is available.", { version: info.latest_version }));
      } else {
        setLauncherUpdate(null);
        showToast(
          t("MiniXS Launcher v{version} is up to date.", { version: state?.launcher_version ?? "" })
        );
      }
    } catch (e) {
      showToast(t("Update check failed: {error}", { error: String(e) }));
    } finally {
      setCheckingUpdate(false);
    }
  };

  const handleInstallSelfUpdate = async () => {
    if (!launcherUpdate) return;
    if (!launcherUpdate.can_auto_update) {
      await api.openExternalUrl(launcherUpdate.release_url).catch(() => {});
      return;
    }
    const phase = state?.process_status.phase;
    if (phase === "running" || phase === "preloading" || phase === "helper_running") {
      showToast(
        t("A game session is currently running. Close the game first so your logs and session stats are saved, then update the launcher."),
        "error"
      );
      return;
    }
    if (selfUpdateLockRef.current || launcherUpdateProgress) return;
    selfUpdateLockRef.current = true;
    setLauncherUpdateProgress({
      stage: "downloading",
      percent: 2,
      message: t("Starting update to v{version}...", { version: launcherUpdate.latest_version }),
    });
    try {
      await api.installSelfUpdate(launcherUpdate);
    } catch (e) {
      selfUpdateLockRef.current = false;
      setLauncherUpdateProgress(null);
      const errMsg = e instanceof Error ? e.message : String(e);
      showToast(t("Launcher update blocked: {error}", { error: errMsg }), "error");
    }
  };

  const handleCaptureScreenshot = async () => {
    if (capturingScreenshot) return;
    setCapturingScreenshot(true);
    try {
      const shot = await api.captureScreenshot();
      showToast(t("Saved screenshot: {name} ({width}x{height})", { name: shot.name, width: shot.width, height: shot.height }));
      const list = await api.listSessionScreenshots().catch(() => null);
      if (list) setScreenshots(list);
      refreshReportPreview();
    } catch (e) {
      showToast(t("Screenshot failed: {error}", { error: String(e) }));
    } finally {
      setCapturingScreenshot(false);
    }
  };

  const handleCopyScreenshot = async (shot: ScreenshotInfo) => {
    try {
      await api.copyScreenshotToClipboard(shot.path);
      showToast(t("Copied {width}x{height} image to clipboard.", { width: shot.width, height: shot.height }));
    } catch (e) {
      showToast(t("Copy image failed: {error}", { error: String(e) }));
    }
  };

  const activeBuild = state.config.builds.find(
    (b) => b.id === state.config.active_build_id
  );
  const isVerifiedTester = Boolean(state.config.tester_key?.trim());
  const testerName = isVerifiedTester
    ? state.config.tester_name?.trim() || t("Tester")
    : null;
  const isSourceBuild = activeBuild?.source === "source";
  const visibleReleases = filterVisibleMiniViReleases(releases, isVerifiedTester);
  const miniViUpdateRelease = findNewerStableMiniViRelease(
    visibleReleases,
    activeBuild ?? null,
    advisories
  );

  const presenceAlreadyEnabled = state.config.presence_opt_in === true;
  const telemetryAlreadyEnabled = state.config.telemetry_opt_in === true;
  const showPresencePrompt = !presenceAlreadyEnabled;
  const showTelemetryPrompt = !telemetryAlreadyEnabled;

  const showConsentModal =
    splashState === "gone" &&
    state.config.input_mode_chosen &&
    (showPresencePrompt || showTelemetryPrompt) &&
    state.config.telemetry_consent_version !== state.launcher_version;

  const effectiveConsentPresence = presenceAlreadyEnabled || (showPresencePrompt && consentPresence);
  const effectiveConsentTelemetry = telemetryAlreadyEnabled || (showTelemetryPrompt && consentTelemetry);
  const hasNewConsentChecked =
    (showPresencePrompt && consentPresence) || (showTelemetryPrompt && consentTelemetry);

  const handleSaveConsent = async (presence: boolean, telemetry: boolean) => {
    setSavingConsent(true);
    try {
      const config = await api.saveTelemetryConsent(presence, telemetry);
      setState((prev) => (prev ? { ...prev, config } : prev));
      setConsentPresence(false);
      setConsentTelemetry(false);
      refreshTelemetryPreview();
      if (presence || telemetry) {
        window.setTimeout(() => {
          refreshOnlineCount();
        }, 1200);
      }
      if (presence && telemetry) {
        showToast(t("Saved: presence & anonymous telemetry enabled and remembered."));
      } else if (telemetry) {
        showToast(t("Saved: anonymous telemetry enabled and remembered."));
      } else if (presence) {
        showToast(t("Saved: active-user presence enabled and remembered (no hardware/settings sent)."));
      } else {
        showToast(t("Closed: presence and telemetry remain disabled for this version."));
      }
    } catch (e) {
      showToast(t("Could not save privacy choice: {error}", { error: String(e) }));
    } finally {
      setSavingConsent(false);
    }
  };

  const consentPreviewJson = (() => {
    if (!telemetryPreview) return t("// Loading payload preview...");
    if (effectiveConsentTelemetry) {
      return telemetryPreview.telemetry_payload_json;
    }
    if (effectiveConsentPresence) {
      return telemetryPreview.presence_payload_json;
    }
    return showTelemetryPrompt
      ? telemetryPreview.telemetry_payload_json
      : telemetryPreview.presence_payload_json;
  })();

  const consentBannerTitle =
    showPresencePrompt && showTelemetryPrompt
      ? t("Active-User Count & Anonymous Telemetry (v{version})", { version: state.launcher_version })
      : showTelemetryPrompt
      ? t("Enable Anonymous Build & Hardware Telemetry? (v{version})", { version: state.launcher_version })
      : t("Enable Active-User Presence? (v{version})", { version: state.launcher_version });

  const consentBannerSub =
    showPresencePrompt && showTelemetryPrompt
      ? t("Check the option(s) you want to enable and click Confirm, or click Close to continue without enabling them. Selected options are remembered across future updates. Zero IP storage, zero usernames, zero file paths.")
      : showTelemetryPrompt
      ? t("Active-User Presence is already enabled and remembered. Check the box below and click Confirm to also share anonymous build & hardware telemetry, or click Close to keep it off.")
      : t("Anonymous Build & Hardware Telemetry is already enabled and remembered. Check the box below and click Confirm to also enable Active-User Presence, or click Close to keep it off.");

  const consentPrimaryLabel = (() => {
    if (showPresencePrompt && showTelemetryPrompt) {
      if (consentPresence && consentTelemetry) return t("Confirm Selected");
      if (consentTelemetry) return t("Confirm Telemetry");
      if (consentPresence) return t("Confirm Presence Only");
      return t("Confirm");
    }
    if (showTelemetryPrompt) return t("Confirm & Enable Telemetry");
    return t("Confirm & Enable Presence");
  })();

  const latestMiniViRelease =
    miniViUpdateRelease ??
    visibleReleases.find((r) => activeBuild && r.tag_name === activeBuild.version) ??
    pickRecommendedStableRelease(visibleReleases, advisories) ??
    visibleReleases[0] ??
    null;
  const currentLauncherVerForSeen = latestLauncherRelease?.update_available
    ? latestLauncherRelease.latest_version
    : state.launcher_version;
  const currentMiniViTagForSeen = latestMiniViRelease?.tag_name ?? null;
  const hasUnreadLauncher =
    state.config.last_seen_launcher_version !== currentLauncherVerForSeen;
  const hasUnreadMiniVi = Boolean(
    currentMiniViTagForSeen &&
      state.config.last_seen_minivi_tag !== currentMiniViTagForSeen
  );
  const hasUnreadWhatsNew = hasUnreadLauncher || hasUnreadMiniVi;

  const handleOpenWhatsNew = (tab?: WhatsNewTab) => {
    const initial: WhatsNewTab =
      tab ?? (hasUnreadMiniVi && !hasUnreadLauncher ? "minivi" : "launcher");
    setWhatsNewTab(initial);
    if (hasUnreadLauncher || hasUnreadMiniVi) {
      api
        .markWhatsNewSeen(currentLauncherVerForSeen, currentMiniViTagForSeen)
        .then((config) => {
          setState((prev) => (prev ? { ...prev, config } : prev));
        })
        .catch(() => {});
    }
  };

  return (
    <div className="desktop-shell">
      <div className="desktop-body">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          preflight={state.preflight}
          processStatus={state.process_status}
          enabledModsCount={(modsState?.mods ?? []).filter((m) => m.enabled).length}
          saveBackupsCount={saveBackups.length}
          labRunsCount={labRuns.length}
          miniViUpdateTag={miniViUpdateRelease?.tag_name ?? null}
          onlineCount={onlineCount}
          refreshingOnline={refreshingOnline}
          onRefreshOnlineCount={() => refreshOnlineCount(true)}
          launcherVersion={state.launcher_version}
          launcherUpdate={launcherUpdate}
          launcherUpdateProgress={launcherUpdateProgress}
          checkingUpdate={checkingUpdate}
          onCheckSelfUpdate={handleCheckSelfUpdate}
          onInstallSelfUpdate={handleInstallSelfUpdate}
          onOpenExternalUrl={(url) => api.openExternalUrl(url).catch(() => {})}
          onOpenFaq={() => setFaqOpen(true)}
        />

        <main className="viewport">
          {claimedApproval && (
            <div className="tester-claim-banner-wrap">
              <div className="tester-claim-banner" role="status" aria-live="polite">
                <div className="tester-claim-banner-main">
                  <CheckCircle2 size={18} className="tester-claim-icon" />
                  <div className="tester-claim-copy">
                    <div className="tester-claim-title">
                      <strong>
                        {tn("You're approved! Welcome to MiniXS v2.0 Early Access, {name}", {
                          name: <span className="mono">{claimedApproval.testerName}</span>,
                        })}
                      </strong>
                      <span className="lab-badge ok">{t("Key Activated")}</span>
                    </div>
                    <p className="tester-claim-sub">
                      {tn(
                        "Your tester invite key was automatically saved and v2.0 pre-releases are now unlocked. DM {bot} with {cmd} to get your Discord/Fluxer tester role.",
                        {
                          bot: <strong className="mono">MiniVI_Bot</strong>,
                          cmd: <span className="mono">{"!verify <key>"}</span>,
                        }
                      )}
                    </p>
                  </div>
                </div>
                <div className="tester-claim-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      navigator.clipboard
                        .writeText(`!verify ${claimedApproval.key}`)
                        .then(() => {
                          setCopiedClaimKind("verify");
                          showToast(t("Copied !verify command — paste it in a DM to MiniVI_Bot."));
                        })
                        .catch(() => {
                          showToast(t("Could not copy to clipboard."), "error");
                        });
                    }}
                  >
                    {copiedClaimKind === "verify" ? <Check size={13} /> : <Copy size={13} />}
                    <span>
                      {copiedClaimKind === "verify" ? t("Copied !verify") : t("Copy !verify Command")}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      navigator.clipboard
                        .writeText(claimedApproval.key)
                        .then(() => {
                          setCopiedClaimKind("key");
                          showToast(t("Tester invite key copied to clipboard."));
                        })
                        .catch(() => {
                          showToast(t("Could not copy key to clipboard."), "error");
                        });
                    }}
                  >
                    {copiedClaimKind === "key" ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedClaimKind === "key" ? t("Copied Key") : t("Copy Key")}</span>
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    title={t("Dismiss approval banner")}
                    aria-label={t("Dismiss approval banner")}
                    onClick={() => setClaimedApproval(null)}
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "play" && (
            <PlayView
              hardware={state.hardware}
              config={state.config}
              preflight={state.preflight}
              toolchain={state.toolchain}
              processStatus={state.process_status}
              preloadProgress={state.preload_progress}
              releases={releases}
              releasesLoading={releasesLoading}
              releasesError={releasesError}
              commits={commits}
              commitsLoading={commitsLoading}
              commitsError={commitsError}
              buildProgress={buildProgress}
              advisories={advisories}
              launcherVersion={state.launcher_version}
              launcherUpdate={launcherUpdate}
              launcherUpdateProgress={launcherUpdateProgress}
              installingReleaseTag={installingReleaseTag}
              onInstallSelfUpdate={handleInstallSelfUpdate}
              onLaunchPlay={handleLaunchPlay}
              onSkipWarmup={handleSkipWarmup}
              onStopProcess={handleStopProcess}
              onCaptureScreenshot={handleCaptureScreenshot}
              capturingScreenshot={capturingScreenshot}
              onSelectBuild={handleSelectBuild}
              onSelectProfile={handleSelectProfile}
              onAddLocalBuild={handleAddLocalBuild}
              onRemoveBuild={handleRemoveBuild}
              onFetchReleases={() => {
                refreshReleases(true);
                api.fetchAdvisories(true).then(setAdvisories).catch(() => {});
              }}
              onInstallRelease={handleInstallRelease}
              onFetchCommits={() => refreshCommits(true)}
              onBuildFromSource={handleBuildFromSource}
              onRefreshToolchain={handleRefreshToolchain}
              onOpenExternalUrl={(url) => api.openExternalUrl(url).catch(() => {})}
              onNavigate={setActiveTab}
              presentMonStatus={presentMonStatus}
              presentMonRecording={presentMonRecording}
              togglingPresentMon={togglingPresentMon}
              onStartPresentMon={async () => {
                if (togglingPresentMon) return;
                setTogglingPresentMon(true);
                try {
                  const rec = await api.startPresentmonCapture();
                  setPresentMonRecording(rec);
                } catch (e) {
                  showToast(e instanceof Error ? e.message : String(e), "error");
                } finally {
                  setTogglingPresentMon(false);
                }
              }}
              onStopPresentMon={async () => {
                if (togglingPresentMon) return;
                setTogglingPresentMon(true);
                try {
                  const rec = await api.stopPresentmonCapture();
                  setPresentMonRecording(rec);
                } catch (e) {
                  showToast(e instanceof Error ? e.message : String(e), "error");
                } finally {
                  setTogglingPresentMon(false);
                }
              }}
              onGrantPresentMonEtw={async () => {
                try {
                  const msg = await api.grantPresentmonEtwPermission();
                  await refreshPresentMonStatus();
                  showToast(msg);
                } catch (e) {
                  showToast(t("ETW permission setup skipped: {error}", { error: String(e) }));
                }
              }}
              onApplyNvShaderHeap={() => handleRunHelper("nv-profile")}
              onApplySafeNvProfile={() => handleRunHelper("nv-profile-1024")}
              labRunReady={labRunReady}
              onOpenLabRunReady={(runId) => {
                setFocusedLabRunId(runId);
                setLabRunReady(null);
                refreshLabRuns();
                setActiveTab("lab");
              }}
              onDismissLabRunReady={() => setLabRunReady(null)}
              hasUnreadWhatsNew={hasUnreadWhatsNew}
              onOpenWhatsNew={handleOpenWhatsNew}
              onDismissColdLaunchNotice={handleDismissColdLaunchNotice}
              isVerifiedTester={isVerifiedTester}
              onApplyForTester={() => {
                setAutoOpenTesterApp(true);
                setActiveTab("tester");
              }}
              onSetHidePrereleaseWarning={async (hide) => {
                const config = await api.setHidePrereleaseWarning(hide);
                setState((prev) => (prev ? { ...prev, config } : prev));
                showToast(
                  hide
                    ? t("Prerelease warning banner hidden for test builds.")
                    : t("Prerelease warning banner re-enabled.")
                );
              }}
              onAutoTuneForPc={handleAutoTuneForPc}
              autoTuning={autoTuning}
              onCheckSelfUpdate={handleCheckSelfUpdate}
              checkingSelfUpdate={checkingUpdate}
              modsState={modsState}
              modsBusy={modsBusy}
              onDisableWinmmProxy={async () => {
                setModsBusy(true);
                try {
                  const next = await api.toggleWinmmProxy(false);
                  setModsState(next);
                  showToast(t("Safely disabled winmm.dll (renamed to winmm.dll.disabled)."));
                } catch (e) {
                  showToast(t("Could not disable winmm.dll: {error}", { error: String(e) }), "error");
                } finally {
                  setModsBusy(false);
                }
              }}
            />
          )}

          {activeTab === "setup" && (
            <SetupView
              hardware={state.hardware}
              config={state.config}
              preflight={state.preflight}
              processStatus={state.process_status}
              preloadProgress={state.preload_progress}
              sessionLogs={state.session_logs}
              onPickTitleDir={handlePickTitleDir}
              onPickTitleExe={handlePickTitleExe}
              gameFolderError={gameFolderError}
              onDismissGameFolderError={() => setGameFolderError(null)}
              onRefreshPreflight={async () => {
                const preflight = await api.refreshPreflight();
                setState((prev) => (prev ? { ...prev, preflight } : prev));
                showToast(t("Preflight updated."));
              }}
              onRunHelper={handleRunHelper}
              onSkipWarmup={handleSkipWarmup}
              onStopProcess={handleStopProcess}
            />
          )}

          {activeTab === "settings" && (
            <SettingsView
              hardware={state.hardware}
              recommendation={state.recommendation}
              activeBuildVersion={activeBuild?.version ?? null}
              activeBuildExeName={
                activeBuild?.exe_path
                  ? activeBuild.exe_path.split(/[\\/]/).pop() ?? "MiniXS.exe"
                  : null
              }
              nvShaderHeapAppliedExe={state.config.nv_shader_heap_applied_exe ?? null}
              nvShaderHeapAppliedMb={state.config.nv_shader_heap_applied_mb ?? null}
              activeBuildIsV2={Boolean(state.preflight.is_v2_build)}
              settings={state.config.launch_settings}
              profiles={state.config.profiles}
              activeProfileId={state.config.active_profile_id}
              saveBackupsCount={saveBackups.length}
              onOpenSavesTab={() => setActiveTab("saves")}
              enabledModsCount={(modsState?.mods ?? []).filter((m) => m.enabled).length}
              totalModsCount={(modsState?.mods ?? []).length}
              onOpenModsTab={() => setActiveTab("mods")}
              defaultCacheDir={state.default_cache_dir}
              defaultDataDir={state.default_data_dir}
              autoUpdateLauncher={state.config.auto_update_launcher}
              onToggleAutoUpdateLauncher={async (enabled) => {
                const config = await api.setAutoUpdateLauncher(enabled);
                setState((prev) => (prev ? { ...prev, config } : prev));
                showToast(
                  enabled
                    ? t("Launcher will auto-update on startup when new versions release.")
                    : t("Launcher will notify you when updates are available.")
                );
              }}
              hidePrereleaseWarning={Boolean(state.config.hide_prerelease_warning)}
              onToggleHidePrereleaseWarning={async (hide) => {
                const config = await api.setHidePrereleaseWarning(hide);
                setState((prev) => (prev ? { ...prev, config } : prev));
                showToast(
                  hide
                    ? t("Prerelease warning banner hidden for test builds.")
                    : t("Prerelease warning banner re-enabled.")
                );
              }}
              autoSendReports={state.config.auto_send_reports}
              reportEndpointUrl={state.config.report_endpoint_url}
              onUpdateReportPreferences={async (autoSend, endpointUrl) => {
                const config = await api.setReportPreferences(autoSend, endpointUrl);
                setState((prev) => (prev ? { ...prev, config } : prev));
                refreshReportPreview();
                showToast(t("Report submission settings saved."));
              }}
              releaseFeedUrl={state.config.release_feed_url}
              onUpdateReleaseFeedUrl={async (url) => {
                const config = await api.setReleaseFeedUrl(url);
                setState((prev) => (prev ? { ...prev, config } : prev));
                showToast(url ? t("Fallback release feed saved.") : t("Fallback release feed cleared."));
                refreshReleases();
              }}
              presenceOptIn={Boolean(state.config.presence_opt_in)}
              telemetryOptIn={Boolean(state.config.telemetry_opt_in)}
              telemetryInstallId={state.config.telemetry_install_id}
              telemetryEndpointUrl={state.config.telemetry_endpoint_url}
              telemetryPreview={telemetryPreview}
              onUpdateTelemetryPreferences={async (presence, telemetry, endpointUrl) => {
                try {
                  const config = await api.setTelemetryPreferences(
                    presence,
                    telemetry,
                    endpointUrl
                  );
                  setState((prev) => (prev ? { ...prev, config } : prev));
                  setConsentPresence(Boolean(config.presence_opt_in));
                  setConsentTelemetry(Boolean(config.telemetry_opt_in));
                  refreshTelemetryPreview();
                  window.setTimeout(() => {
                    refreshOnlineCount();
                  }, 1200);
                  showToast(t("Presence & telemetry settings saved."));
                } catch (e) {
                  showToast(t("Could not save telemetry preferences: {error}", { error: String(e) }));
                }
              }}
              onResetTelemetryId={async () => {
                try {
                  const config = await api.resetTelemetryInstallId();
                  setState((prev) => (prev ? { ...prev, config } : prev));
                  refreshTelemetryPreview();
                  showToast(t("Generated a new random anonymous install ID."));
                } catch (e) {
                  showToast(t("Could not reset install ID: {error}", { error: String(e) }));
                }
              }}
              perfLogShareMode={state.config.perf_log_share_mode ?? "ask"}
              onUpdatePerfLogShareMode={async (mode) => {
                try {
                  const config = await api.setPerfLogShareMode(mode);
                  setState((prev) => (prev ? { ...prev, config } : prev));
                  showToast(
                    mode === "always"
                      ? t("Performance logs will share automatically after 5m+ runs or crashes.")
                      : mode === "never"
                      ? t("Post-run performance log prompts disabled (manual sharing stays available).")
                      : t("Launcher will ask before sharing performance logs after 5m+ runs or crashes.")
                  );
                } catch (e) {
                  showToast(t("Could not save preference: {error}", { error: String(e) }));
                }
              }}
              onUpdateSettings={async (next) => {
                await handleUpdateSettings(next);
                const save_folders = await api.listSaveFolders().catch(() => null);
                if (save_folders) {
                  setState((prev) => (prev ? { ...prev, save_folders } : prev));
                }
              }}
              onPickCacheDir={async () => {
                const picked = await api.pickFolder(
                  t("Select Cache Folder (VICTORY_CACHE_DIR)")
                );
                if (!picked) return;
                await handleUpdateSettings({
                  ...state.config.launch_settings,
                  cache_dir: picked,
                });
                showToast(t("Cache folder updated."));
              }}
              onSelectProfile={handleSelectProfile}
              onCreateProfile={handleCreateProfile}
              onUpdateProfile={handleUpdateProfile}
              onDeleteProfile={handleDeleteProfile}
              onResetRecommended={handleResetRecommended}
              onCopyCommand={(cmd) => {
                navigator.clipboard.writeText(cmd).catch(() => {});
                showToast(t("CLI command copied."));
              }}
              presentMonStatus={presentMonStatus}
              installingPresentMon={installingPresentMon}
              onInstallPresentMon={async () => {
                setInstallingPresentMon(true);
                try {
                  const status = await api.installPresentmonBinary();
                  setPresentMonStatus(status);
                  showToast(t("Installed official MIT PresentMon console binary."));
                } catch (e) {
                  showToast(t("PresentMon install failed: {error}", { error: String(e) }));
                } finally {
                  setInstallingPresentMon(false);
                }
              }}
              onGrantPresentMonEtw={async () => {
                try {
                  const msg = await api.grantPresentmonEtwPermission();
                  await refreshPresentMonStatus();
                  showToast(msg);
                } catch (e) {
                  showToast(t("ETW permission setup skipped: {error}", { error: String(e) }));
                }
              }}
              fullPreloadDisabled={
                !state.preflight.title_dir_valid ||
                !state.preflight.build_valid ||
                state.process_status.phase === "running" ||
                state.process_status.phase === "preloading" ||
                state.process_status.phase === "helper_running"
              }
              onRunFullOfflinePreload={async () => {
                await handleRunHelper("full-preload");
                setActiveTab("setup");
              }}
              onApplySafeNvProfile={() => handleRunHelper("nv-profile-1024")}
            />
          )}

          {activeTab === "mods" && (
            <ModsView
              modsState={modsState}
              modsBusy={modsBusy}
              activeProfileId={state.config.active_profile_id}
              activeBuildExeName={
                activeBuild?.exe_path
                  ? activeBuild.exe_path.split(/[\\/]/).pop() ?? "MiniXS.exe"
                  : null
              }
              onRefreshMods={() => {
                refreshMods();
                showToast(t("Mods folder rescanned."));
              }}
              onOpenModsFolder={async () => {
                try {
                  await api.openModsFolder();
                  refreshMods();
                } catch (e) {
                  showToast(t("Could not open mods folder: {error}", { error: String(e) }), "error");
                }
              }}
              onAddModFile={async () => {
                const picked = await api.pickModFile();
                if (!picked) return { status: "cancelled" as const };
                setModsBusy(true);
                try {
                  const res = await api.addModFile(picked, false);
                  setModsState(res.state);
                  if (res.status === "exists") {
                    return {
                      status: "exists" as const,
                      sourcePath: picked,
                      fileName: res.file_name,
                    };
                  }
                  showToast(t("Added {file} to mods folder.", { file: res.file_name }));
                  return { status: "copied" as const, fileName: res.file_name };
                } catch (e) {
                  showToast(t("Could not add mod: {error}", { error: String(e) }), "error");
                  return { status: "error" as const };
                } finally {
                  setModsBusy(false);
                }
              }}
              onConfirmOverwriteMod={async (sourcePath) => {
                setModsBusy(true);
                try {
                  const res = await api.addModFile(sourcePath, true);
                  setModsState(res.state);
                  showToast(t("Updated {file} in mods folder.", { file: res.file_name }));
                } catch (e) {
                  showToast(t("Could not overwrite mod: {error}", { error: String(e) }), "error");
                } finally {
                  setModsBusy(false);
                }
              }}
              onToggleMod={async (modPath, enabled) => {
                setModsBusy(true);
                try {
                  const next = await api.toggleMod(modPath, enabled);
                  setModsState(next);
                  showToast(enabled ? t("Mod enabled.") : t("Mod disabled (renamed to .disabled)."));
                } catch (e) {
                  showToast(t("Could not toggle mod: {error}", { error: String(e) }), "error");
                } finally {
                  setModsBusy(false);
                }
              }}
              onSetAllModsEnabled={async (enabled) => {
                setModsBusy(true);
                try {
                  const next = await api.setAllModsEnabled(enabled);
                  setModsState(next);
                  showToast(enabled ? t("Enabled all mods.") : t("Disabled all mods."));
                } catch (e) {
                  showToast(t("Bulk toggle error: {error}", { error: String(e) }), "error");
                  refreshMods();
                } finally {
                  setModsBusy(false);
                }
              }}
              onRemoveMod={async (modPath) => {
                setModsBusy(true);
                try {
                  const next = await api.removeModFile(modPath);
                  setModsState(next);
                  showToast(t("Removed mod file."));
                } catch (e) {
                  showToast(t("Could not remove mod: {error}", { error: String(e) }), "error");
                } finally {
                  setModsBusy(false);
                }
              }}
              onToggleWinmmProxy={async (enabled) => {
                setModsBusy(true);
                try {
                  const next = await api.toggleWinmmProxy(enabled);
                  setModsState(next);
                  showToast(
                    enabled
                      ? t("Restored winmm.dll beside MiniXS.exe.")
                      : t("Safely disabled winmm.dll (renamed to winmm.dll.disabled).")
                  );
                } catch (e) {
                  showToast(t("Could not toggle winmm.dll: {error}", { error: String(e) }), "error");
                } finally {
                  setModsBusy(false);
                }
              }}
              onOpenExternalUrl={(url) => api.openExternalUrl(url).catch(() => {})}
            />
          )}

          {activeTab === "saves" && (
            <SavesView
              settings={state.config.launch_settings}
              defaultDataDir={state.default_data_dir}
              saveFolders={state.save_folders}
              saveBackups={saveBackups}
              saveBackupBusy={saveBackupBusy}
              isBusyRunning={
                state.process_status.phase === "running" ||
                state.process_status.phase === "preloading" ||
                state.process_status.phase === "helper_running"
              }
              onSelectSaveDir={async (dataDir) => {
                await handleUpdateSettings({
                  ...state.config.launch_settings,
                  data_dir: dataDir,
                });
                const save_folders = await api.listSaveFolders().catch(() => null);
                if (save_folders) {
                  setState((prev) => (prev ? { ...prev, save_folders } : prev));
                }
                showToast(dataDir ? t("Switched active save folder.") : t("Reset to default save folder."));
              }}
              onPickDataDir={async () => {
                const picked = await api.pickFolder(
                  t("Select Saves / Data Folder (VICTORY_DATA_DIR / LARP_DATA_DIR)")
                );
                if (!picked) return;
                await handleUpdateSettings({
                  ...state.config.launch_settings,
                  data_dir: picked,
                });
                const save_folders = await api.listSaveFolders().catch(() => null);
                if (save_folders) {
                  setState((prev) => (prev ? { ...prev, save_folders } : prev));
                }
                showToast(t("Saves folder updated."));
              }}
              onRefreshSaveFolders={async () => {
                const [save_folders, list] = await Promise.all([
                  api.listSaveFolders().catch(() => null),
                  api.listSaveBackups().catch(() => null),
                ]);
                if (save_folders) {
                  setState((prev) => (prev ? { ...prev, save_folders } : prev));
                }
                if (list) setSaveBackups(list);
                showToast(t("Save folders and backups refreshed."));
              }}
              onCreateSaveBackup={async () => {
                setSaveBackupBusy(true);
                try {
                  const created = await api.createSaveBackup();
                  const list = await api.listSaveBackups().catch(() => [created]);
                  setSaveBackups(list);
                  showToast(
                    t("Backed up {count} save file(s) ({label}).", { count: created.file_count, label: created.label })
                  );
                } catch (e) {
                  showToast(t("Save backup failed: {error}", { error: String(e) }), "error");
                } finally {
                  setSaveBackupBusy(false);
                }
              }}
              onRestoreSaveBackup={async (backupId) => {
                setSaveBackupBusy(true);
                try {
                  const list = await api.restoreSaveBackup(backupId);
                  setSaveBackups(list);
                  const save_folders = await api.listSaveFolders().catch(() => null);
                  if (save_folders) {
                    setState((prev) => (prev ? { ...prev, save_folders } : prev));
                  }
                  showToast(t("Restored save backup (previous saves backed up automatically)."));
                } catch (e) {
                  showToast(t("Restore failed: {error}", { error: String(e) }), "error");
                } finally {
                  setSaveBackupBusy(false);
                }
              }}
              onImportSaveFolder={async () => {
                const picked = await api.pickFolder(
                  t("Select Local Save Folder to Import (00000000-0000-0000-0000-00007952987a)")
                );
                if (!picked) return;
                setSaveBackupBusy(true);
                try {
                  const copied = await api.importSaveFolder(picked);
                  const [list, save_folders] = await Promise.all([
                    api.listSaveBackups().catch(() => null),
                    api.listSaveFolders().catch(() => null),
                  ]);
                  if (list) setSaveBackups(list);
                  if (save_folders) {
                    setState((prev) => (prev ? { ...prev, save_folders } : prev));
                  }
                  showToast(
                    t("Imported {count} save file(s) (previous saves backed up automatically).", { count: copied })
                  );
                } catch (e) {
                  showToast(t("Save import failed: {error}", { error: String(e) }), "error");
                } finally {
                  setSaveBackupBusy(false);
                }
              }}
              onDeleteSaveBackup={async (backupId) => {
                setSaveBackupBusy(true);
                try {
                  const list = await api.deleteSaveBackup(backupId);
                  setSaveBackups(list);
                  showToast(t("Deleted local save backup."));
                } catch (e) {
                  showToast(t("Delete failed: {error}", { error: String(e) }), "error");
                } finally {
                  setSaveBackupBusy(false);
                }
              }}
              onOpenSavesFolder={() => {
                api.openSavesFolder().catch((e) => showToast(t("Could not open folder: {error}", { error: String(e) })));
              }}
            />
          )}

          {activeTab === "lab" && (
            <LabRunsView
              runs={labRuns}
              focusRunId={focusedLabRunId}
              presentMonStatus={presentMonStatus}
              onGrantPresentMonEtw={async () => {
                try {
                  const msg = await api.grantPresentmonEtwPermission();
                  await refreshPresentMonStatus();
                  showToast(msg);
                } catch (e) {
                  showToast(t("ETW permission setup skipped: {error}", { error: String(e) }));
                }
              }}
              onRefreshRuns={() => {
                refreshLabRuns();
                showToast(t("Lab runs refreshed."));
              }}
              onRefreshRun={async (runId) => {
                try {
                  const updated = await api.refreshLabRun(runId);
                  setLabRuns((prev) =>
                    prev.map((r) => (r.id === updated.id ? updated : r))
                  );
                  showToast(t("Re-parsed run log and screenshots."));
                } catch (e) {
                  showToast(t("Refresh failed: {error}", { error: String(e) }));
                }
              }}
              onAttachPresentmon={async (runId) => {
                try {
                  const capturePath = await api.pickPresentmonCsv();
                  if (!capturePath) return;
                  const updated = await api.attachPresentmonCsv(runId, capturePath);
                  setLabRuns((prev) =>
                    prev.map((r) => (r.id === updated.id ? updated : r))
                  );
                  const kind = capturePath.toLowerCase().endsWith(".json")
                    ? "CapFrameX JSON"
                    : "PresentMon CSV";
                  showToast(
                    updated.attachments.presentmon_ready
                      ? t("{kind} attached (Ready).", { kind })
                      : t("{kind} attached.", { kind })
                  );
                } catch (e) {
                  showToast(t("Attach capture failed: {error}", { error: String(e) }));
                }
              }}
              onRevealPresentmon={(csvPath) =>
                api.revealPresentmonCsv(csvPath).catch(() => {})
              }
              onCopyObjectiveReport={async (runId) => {
                try {
                  const md = await api.getLabRunMarkdown(runId);
                  await navigator.clipboard.writeText(md);
                  const matched = labRuns.find((r) => r.id === runId);
                  const frames = matched?.attachments.presentmon_valid_frames ?? 0;
                  if (matched && (!matched.attachments.presentmon_ready || frames < 300)) {
                    showToast(
                      t("Report copied (note: only {frames} PresentMon frames captured — PortWatch requires ≥ 300 frames / 1+ min).", { frames })
                    );
                  } else {
                    showToast(t("Objective PortWatch Lab report copied."));
                  }
                } catch (e) {
                  showToast(t("Copy report failed: {error}", { error: String(e) }));
                }
              }}
              onOpenScreenshotsFolder={() => api.openScreenshotsFolder().catch(() => {})}
              onOpenExternalUrl={(url) => api.openExternalUrl(url).catch(() => {})}
              uploadedLogKeys={uploadedLogKeys}
              sharingPerfLog={sharingPerfLog}
              onSharePerfLog={(run) => {
                setPerfLogShareError(null);
                setPerfLogShareTarget({
                  mode: "manual",
                  labRunId: run.id,
                  logPath: run.log_path,
                  sourceLabel: `${run.settings_summary.minivi_version} · ${
                    run.preset === "portwatch-rt" ? t("RT On Lab run") : t("RT Off Lab run")
                  }`,
                });
              }}
              onViewRunCharts={handleOpenRunCharts}
              onDeleteRun={async (runId) => {
                try {
                  const next = await api.deleteLabRun(runId);
                  setLabRuns(next);
                  showToast(t("Lab run removed."));
                } catch (e) {
                  showToast(t("Delete failed: {error}", { error: String(e) }));
                }
              }}
            />
          )}

          {activeTab === "logs" && (
            <LogsReportView
              sessionLogs={state.session_logs}
              victoryLogs={state.victory_logs}
              selectedLogPath={selectedLogPath}
              selectedLogContent={selectedLogContent}
              analysis={logAnalysis}
              timeseries={playLogTimeseries}
              loadingTimeseries={loadingTimeseries}
              timeseriesError={timeseriesError}
              compareLogPath={compareLogPath}
              compareSeries={compareSeries}
              loadingCompare={loadingCompare}
              viewMode={logViewMode}
              reportPreview={reportPreview}
              screenshots={screenshots}
              isGameRunning={state.process_status.phase === "running"}
              capturingScreenshot={capturingScreenshot}
              customRedactions={state.config.custom_redactions}
              reportEndpointUrl={state.config.report_endpoint_url}
              sendingReport={sendingReport}
              sharingPerfLog={sharingPerfLog}
              perfLogSent={(() => {
                if (selectedLogPath) {
                  const key = selectedLogPath.split(/[\\/]/).pop()?.toLowerCase() ?? "";
                  return Boolean(key && uploadedLogKeys.has(key));
                }
                if (lastPerfCandidate?.log_path?.trim()) {
                  const candKey =
                    lastPerfCandidate.log_path.trim().split(/[\\/]/).pop()?.toLowerCase() ?? "";
                  return Boolean(candKey && uploadedLogKeys.has(candKey));
                }
                if (state.session_logs.length > 0 || lastPerfCandidate) {
                  return liveSessionUploaded;
                }
                const newest = state.victory_logs[0]?.name?.toLowerCase() ?? "";
                return Boolean(newest) && uploadedLogKeys.has(newest);
              })()}
              onSelectLogSource={handleSelectLogSource}
              onSelectCompareLog={handleSelectCompareLog}
              onChangeViewMode={setLogViewMode}
              onRefreshLogs={async () => {
                await handleRefreshLogs();
                const list = await api.listSessionScreenshots().catch(() => null);
                if (list) setScreenshots(list);
              }}
              onClearSessionLogs={async () => {
                await api.clearSessionLogs();
                setState((prev) => (prev ? { ...prev, session_logs: [] } : prev));
              }}
              onCaptureScreenshot={handleCaptureScreenshot}
              onCopyScreenshot={handleCopyScreenshot}
              onOpenScreenshotsFolder={() => api.openScreenshotsFolder().catch(() => {})}
              onSendReport={handleSendReport}
              onSharePerfLog={() => {
                setPerfLogShareError(null);
                const selectedFile = state.victory_logs.find((f) => f.path === selectedLogPath);
                const attachCandidate = !selectedLogPath ? lastPerfCandidate ?? undefined : undefined;
                setPerfLogShareTarget({
                  mode: "manual",
                  candidate: attachCandidate,
                  logPath: selectedLogPath || attachCandidate?.log_path || null,
                  sourceLabel: selectedFile
                    ? selectedFile.name
                    : t("Live Session ({count} lines)", { count: state.session_logs.length }),
                });
              }}
              onExportZip={handleExportZip}
              onCopySummary={handleCopySummary}
              onSubmitGithubIssue={handleSubmitGithubIssue}
              onOpenLogsFolder={() => api.openVictoryLogsFolder().catch(() => {})}
              onUpdateCustomRedactions={async (terms) => {
                const config = await api.setCustomRedactions(terms);
                setState((prev) => (prev ? { ...prev, config } : prev));
                refreshReportPreview();
              }}
            />
          )}

          {activeTab === "tester" && (
            <TesterFeedbackView
              testerName={testerName}
              testerShowNameDefault={Boolean(state.config.tester_show_name_default)}
              telemetryEndpointUrl={state.config.telemetry_endpoint_url}
              appliedApplicationId={state.config.tester_application_id ?? null}
              autoOpenApplication={autoOpenTesterApp}
              onConsumeAutoOpenApplication={() => setAutoOpenTesterApp(false)}
              hardware={state.hardware}
              activeBuildVersion={activeBuild?.version ?? null}
              activeProfileId={state.config.active_profile_id}
              settings={state.config.launch_settings}
              lastPerfCandidate={lastPerfCandidate}
              hasRecentLog={
                state.session_logs.length > 0 || state.victory_logs.length > 0
              }
              onVerifyTesterKey={async (key) => {
                const res = await api.verifyTesterKey(key);
                if (res.verify.ok && res.config) {
                  setState((prev) => (prev ? { ...prev, config: res.config! } : prev));
                  showToast(
                    t("Tester key verified — welcome, {name}!", { name: res.verify.tester_name ?? t("Tester") })
                  );
                }
                return res;
              }}
              onClearTesterKey={async () => {
                const config = await api.clearTesterKey();
                setState((prev) => (prev ? { ...prev, config } : prev));
                showToast(t("Signed out of Selected Tester mode."));
              }}
              onUpdateTesterName={async (name) => {
                const config = await api.updateTesterName(name);
                setState((prev) => (prev ? { ...prev, config } : prev));
                showToast(t("Display name updated."));
              }}
              onCopyVerifyCommand={async () => {
                const savedKey = state.config.tester_key?.trim();
                if (!savedKey) {
                  showToast(t("No saved tester token found."), "error");
                  return false;
                }
                try {
                  await navigator.clipboard.writeText(`!verify ${savedKey}`);
                  showToast(t("Copied !verify command — DM MiniVI_Bot on Fluxer to unlock #testers."));
                  return true;
                } catch {
                  showToast(t("Could not copy !verify command to clipboard."), "error");
                  return false;
                }
              }}
              onCopyTesterToken={async () => {
                const savedKey = state.config.tester_key?.trim();
                if (!savedKey) {
                  showToast(t("No saved tester token found."), "error");
                  return false;
                }
                try {
                  await navigator.clipboard.writeText(savedKey);
                  showToast(t("Tester token copied to clipboard."));
                  return true;
                } catch {
                  showToast(t("Could not copy tester token to clipboard."), "error");
                  return false;
                }
              }}
              onSubmitTesterApplication={async (input) => {
                const res = await api.submitTesterApplication(input);
                if (res.ok) {
                  setState((prev) =>
                    prev
                      ? {
                          ...prev,
                          config: {
                            ...prev.config,
                            tester_application_id: res.id ?? 0,
                          },
                        }
                      : prev
                  );
                  showToast(t("Tester application submitted — pending review."));
                  void checkAndAutoClaimTesterKey();
                }
                return res;
              }}
              onCheckTesterClaim={() => checkAndAutoClaimTesterKey({ manual: true })}
              onSaveShowNameDefault={async (showName) => {
                const config = await api.setTesterShowNameDefault(showName);
                setState((prev) => (prev ? { ...prev, config } : prev));
              }}
              onFetchPublicFeed={handleFetchPublicQaFeed}
              onFetchMyReports={handleFetchMyTesterReports}
              onListLogChoices={handleListFeedbackLogChoices}
              onPickLogFile={handlePickLogFile}
              onSubmitFeedback={async (input) => {
                const res = await api.submitTesterFeedback(input);
                if (res.ok) {
                  showToast(
                    res.id != null
                      ? t("Feedback report #{id} submitted.", { id: res.id })
                      : t("Feedback report submitted.")
                  );
                }
                return res;
              }}
            />
          )}
        </main>
      </div>

      {/* Native Bottom Hardware & Status Bar */}
      <footer className="statusbar mono">
        <div className="statusbar-group">
          <span>{state.hardware.gpu.name}</span>
          <span>{state.hardware.gpu.vram_gb_label}</span>
          <span>{state.hardware.system_ram_gb_label} RAM</span>
          <span>{state.hardware.os_name.replace(/\s*\(Build\s+\d+\)/i, "")}</span>
        </div>
        <div className="statusbar-group">
          {isSourceBuild && (
            <span className="statusbar-item">
              <span className={`dot ${state.toolchain.ready_to_build ? "ok" : "warn"}`} />
              <span>
                {state.toolchain.ready_to_build
                  ? t("Toolchain: {kind}", { kind: state.toolchain.linker_kind.toUpperCase() })
                  : t("Toolchain incomplete")}
              </span>
            </span>
          )}
          <span style={{ color: "var(--text-muted)" }}>{t("F1 Menu · F3 Stats")}</span>
        </div>
      </footer>

      {toast && (
        <div
          className={`toast${toast.tone === "error" ? " toast-error" : ""}`}
          role={toast.tone === "error" ? "alert" : "status"}
        >
          {toast.message}
        </div>
      )}

      {splashState === "gone" && !state.config.input_mode_chosen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="input-mode-modal-title"
        >
          <div className="modal-dialog">
            <h2 id="input-mode-modal-title" className="modal-title">
              {t("Choose Your Input Method")}
            </h2>
            <p className="modal-desc">
              {tn(
                "MiniVI uses either {controller} or {kbm} mode — when Keyboard + Mouse is enabled, controllers will not respond until you switch back. Pick how you plan to play:",
                {
                  controller: <strong>{t("Controller")}</strong>,
                  kbm: <strong>{t("Keyboard + Mouse")}</strong>,
                }
              )}
            </p>
            <div className="modal-choices">
              <button
                type="button"
                className="modal-choice-btn"
                disabled={savingInputMode}
                onClick={async () => {
                  setSavingInputMode(true);
                  try {
                    const config = await api.setInputModePreference(false);
                    setState((prev) => (prev ? { ...prev, config } : prev));
                    showToast(
                      t("Input set to Controller. You can change this anytime in Settings.")
                    );
                  } catch (e) {
                    showToast(t("Could not save input mode: {error}", { error: String(e) }));
                  } finally {
                    setSavingInputMode(false);
                  }
                }}
              >
                <span className="modal-choice-head">
                  <Gamepad2 size={16} />
                  <span>{t("Controller")}</span>
                </span>
                <span className="modal-choice-sub">
                  {t("Xbox / PlayStation / XInput gamepad. Disables the Keyboard + Mouse override so your controller works right away.")}
                </span>
              </button>

              <button
                type="button"
                className="modal-choice-btn"
                disabled={savingInputMode}
                onClick={async () => {
                  setSavingInputMode(true);
                  try {
                    const config = await api.setInputModePreference(true);
                    setState((prev) => (prev ? { ...prev, config } : prev));
                    showToast(
                      t("Input set to Keyboard + Mouse. You can change this anytime in Settings.")
                    );
                  } catch (e) {
                    showToast(t("Could not save input mode: {error}", { error: String(e) }));
                  } finally {
                    setSavingInputMode(false);
                  }
                }}
              >
                <span className="modal-choice-head">
                  <Keyboard size={16} />
                  <span>{t("Keyboard + Mouse")}</span>
                </span>
                <span className="modal-choice-sub">
                  {tn(
                    "Play without a controller (enables {controls} & {prompts} on v2.0+, {mnk} on v1). Turn off in Settings if you plug in a controller later.",
                    {
                      controls: <span className="mono">LARP_CONTROLS=mnk</span>,
                      prompts: <span className="mono">LARP_PROMPTS=keys</span>,
                      mnk: <span className="mono">VICTORY_MNK=1</span>,
                    }
                  )}
                </span>
              </button>
            </div>
            <p className="modal-footer-note">
              {tn("You can change this anytime in {path} (or toggle it in-game via the {f1} menu).", {
                path: <strong>{t("Settings → Mouse & Keyboard Input")}</strong>,
                f1: <strong>F1</strong>,
              })}
            </p>
          </div>
        </div>
      )}

      {showConsentModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="consent-modal-title"
        >
          <div className="modal-dialog consent-modal">
            <div className="modal-header-row">
              <h2 id="consent-modal-title" className="modal-title">
                {consentBannerTitle}
              </h2>
              <button
                type="button"
                className="icon-btn"
                disabled={savingConsent}
                onClick={() =>
                  handleSaveConsent(presenceAlreadyEnabled, telemetryAlreadyEnabled)
                }
                title={t("Close without enabling")}
                aria-label={t("Close without enabling")}
              >
                <X size={16} strokeWidth={1.75} />
              </button>
            </div>

            <p className="modal-desc">{consentBannerSub}</p>

            <div className="consent-modal-options">
              {showPresencePrompt && (
                <label className={`consent-option-card ${consentPresence ? "checked" : ""}`}>
                  <input
                    type="checkbox"
                    checked={consentPresence}
                    onChange={(e) => setConsentPresence(e.target.checked)}
                  />
                  <span className="consent-option-body">
                    <span className="consent-option-title">
                      {t("Active-User Presence (Online Count Only)")}
                    </span>
                    <span className="consent-option-sub">
                      {t("Counts this install as active without sending hardware specs, MiniVI version, or settings — sends only a random resettable install ID and launcher version.")}
                    </span>
                  </span>
                </label>
              )}

              {showTelemetryPrompt && (
                <label className={`consent-option-card ${consentTelemetry ? "checked" : ""}`}>
                  <input
                    type="checkbox"
                    checked={consentTelemetry}
                    onChange={(e) => setConsentTelemetry(e.target.checked)}
                  />
                  <span className="consent-option-body">
                    <span className="consent-option-title">
                      {t("Anonymous Build, Hardware & Session Performance Telemetry")}
                    </span>
                    <span className="consent-option-sub">
                      {t("Shares zero-PII MiniVI build tag, GPU/VRAM, CPU, RAM, OS/driver, preset, and post-session summary metrics (duration, avg/min/max FPS, frametime, peak VRAM/RAM, exit/DRED/crash counts, and on crashes only a sanitized crash bucket + module/code signature). Never includes IPs, logs, file paths, usernames, or screenshots.")}
                    </span>
                  </span>
                </label>
              )}
            </div>

            <div className="consent-preview-row">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setConsentPreviewOpen((v) => !v)}
              >
                {consentPreviewOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                <span>{t("Preview exact JSON")}</span>
              </button>
              {!hasNewConsentChecked && (
                <span className="consent-endpoint-note">
                  {consentPreviewOpen
                    ? t("Preview of payload if enabled above:")
                    : t("Check one or both boxes to enable, or click Close.")}
                </span>
              )}
            </div>

            {consentPreviewOpen && (
              <pre className="consent-preview-json mono">{consentPreviewJson}</pre>
            )}

            <div className="modal-actions-row">
              <button
                type="button"
                className="btn"
                disabled={savingConsent}
                onClick={() =>
                  handleSaveConsent(presenceAlreadyEnabled, telemetryAlreadyEnabled)
                }
              >
                {t("Close")}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={savingConsent || !hasNewConsentChecked}
                onClick={() =>
                  handleSaveConsent(effectiveConsentPresence, effectiveConsentTelemetry)
                }
              >
                {consentPrimaryLabel}
              </button>
            </div>

            <p className="modal-footer-note">
              {tn("You can change these preferences or reset your anonymous install ID anytime in {path}.", {
                path: <strong>{t("Settings → Active-User Presence & Anonymous Telemetry")}</strong>,
              })}
            </p>
          </div>
        </div>
      )}

      {guardrailModal === "fsr720p" && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fsr-720p-guard-title"
          onClick={() => {
            if (!guardrailBusy) setGuardrailModal(null);
          }}
        >
          <div
            className="modal-dialog prelaunch-warn-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="prelaunch-warn-head">
              <div className="prelaunch-warn-title-wrap">
                <AlertTriangle size={22} strokeWidth={2.1} className="prelaunch-warn-icon" />
                <div>
                  <h2 id="fsr-720p-guard-title" className="modal-title">
                    {t("720p + FSR / FSR 4 can crash on launch (+0x28f03e8)")}
                  </h2>
                  <p className="modal-desc" style={{ marginTop: 4 }}>
                    {tn(
                      "Running MiniXS at {p720} with {fsr} enabled is known to trigger a {code} crash on FSR 4 setups. Switch to {p1080} or disable FSR to launch cleanly.",
                      {
                        p720: <strong>720p</strong>,
                        fsr: <strong>FSR</strong>,
                        code: <span className="mono">+0x28f03e8</span>,
                        p1080: <strong>1080p</strong>,
                      }
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                disabled={guardrailBusy}
                onClick={() => setGuardrailModal(null)}
                title={t("Cancel launch")}
                aria-label={t("Cancel launch")}
              >
                <X size={15} />
              </button>
            </div>

            <div className="prelaunch-warn-actions">
              <button
                type="button"
                className="prelaunch-warn-action-btn recommended"
                disabled={guardrailBusy}
                onClick={async () => {
                  if (!state) return;
                  setGuardrailBusy(true);
                  try {
                    const nextSettings: LaunchSettings = {
                      ...state.config.launch_settings,
                      series_s_res: "1080",
                      resolution:
                        state.config.launch_settings.resolution === "720"
                          ? "1080"
                          : state.config.launch_settings.resolution,
                    };
                    const config = await api.saveLaunchSettings(nextSettings);
                    setState((prev) => (prev ? { ...prev, config } : prev));
                    setGuardrailModal(null);
                    showToast(t("Switched resolution to 1080p — launching MiniXS."));
                    await executeLaunchPlay();
                  } catch (e) {
                    showToast(t("Could not update resolution: {error}", { error: String(e) }), "error");
                  } finally {
                    setGuardrailBusy(false);
                  }
                }}
              >
                <span className="prelaunch-warn-action-title">
                  <span>{t("Switch to 1080p & Play")}</span>
                  <span className="lab-badge ok">{t("Recommended")}</span>
                </span>
                <span className="prelaunch-warn-action-sub">
                  {t("Keeps FSR upscaling active while avoiding the 720p + FSR 4 crash.")}
                </span>
              </button>

              <button
                type="button"
                className="prelaunch-warn-action-btn"
                disabled={guardrailBusy}
                onClick={async () => {
                  if (!state) return;
                  setGuardrailBusy(true);
                  try {
                    const nextSettings: LaunchSettings = {
                      ...state.config.launch_settings,
                      upscaler: "off",
                      dlss_mode: "off",
                    };
                    const config = await api.saveLaunchSettings(nextSettings);
                    setState((prev) => (prev ? { ...prev, config } : prev));
                    setGuardrailModal(null);
                    showToast(t("Disabled FSR upscaler — launching MiniXS at 720p."));
                    await executeLaunchPlay();
                  } catch (e) {
                    showToast(t("Could not update upscaler: {error}", { error: String(e) }), "error");
                  } finally {
                    setGuardrailBusy(false);
                  }
                }}
              >
                <span className="prelaunch-warn-action-title">
                  <span>{t("Turn Upscaler Off & Play at 720p")}</span>
                </span>
                <span className="prelaunch-warn-action-sub">
                  {t("Keeps 720p output without FSR upscaling.")}
                </span>
              </button>

              <button
                type="button"
                className="prelaunch-warn-action-btn subtle"
                disabled={guardrailBusy}
                onClick={async () => {
                  setGuardrailModal(null);
                  await executeLaunchPlay();
                }}
              >
                <span className="prelaunch-warn-action-title">
                  <span>{t("Launch Anyway")}</span>
                </span>
                <span className="prelaunch-warn-action-sub">
                  {t("Continue with 720p + FSR as currently configured.")}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {guardrailModal === "vram6gb" && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="vram-6gb-guard-title"
          onClick={() => {
            if (!guardrailBusy) setGuardrailModal(null);
          }}
        >
          <div
            className="modal-dialog prelaunch-warn-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="prelaunch-warn-head">
              <div className="prelaunch-warn-title-wrap">
                <AlertTriangle size={22} strokeWidth={2.1} className="prelaunch-warn-icon" />
                <div>
                  <h2 id="vram-6gb-guard-title" className="modal-title">
                    {t("6 GB VRAM GPU detected ({vram})", { vram: state.hardware.gpu.vram_gb_label })}
                  </h2>
                  <p className="modal-desc" style={{ marginTop: 4 }}>
                    {tn(
                      "Windows and open browsers reserve roughly {vram}, leaving ~5 GB usable for MiniXS. Launching with {rt} or above {p1080} can run out of VRAM and crash or stutter heavily.",
                      {
                        vram: <strong>{t("~1 GB of VRAM")}</strong>,
                        rt: <strong>{t("Ray Tracing On")}</strong>,
                        p1080: <strong>1080p</strong>,
                      }
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                disabled={guardrailBusy}
                onClick={() => setGuardrailModal(null)}
                title={t("Cancel launch")}
                aria-label={t("Cancel launch")}
              >
                <X size={15} />
              </button>
            </div>

            <div className="prelaunch-warn-actions">
              <button
                type="button"
                className="prelaunch-warn-action-btn recommended"
                disabled={guardrailBusy}
                onClick={async () => {
                  if (!state) return;
                  setGuardrailBusy(true);
                  try {
                    const nextSettings: LaunchSettings = {
                      ...state.config.launch_settings,
                      console_profile: "series-s",
                      series_s_res: "1080",
                      ray_tracing: false,
                      ray_tracing_mode: "off",
                      stream_budget_mb: null,
                    };
                    const config = await api.saveLaunchSettings(nextSettings);
                    setState((prev) => (prev ? { ...prev, config } : prev));
                    setGuardrailModal(null);
                    showToast(t("Switched to Safe 1080p + RT Off — launching MiniXS."));
                    await executeLaunchPlay();
                  } catch (e) {
                    showToast(t("Could not update settings: {error}", { error: String(e) }), "error");
                  } finally {
                    setGuardrailBusy(false);
                  }
                }}
              >
                <span className="prelaunch-warn-action-title">
                  <span>{t("Switch to Safe 1080p + RT Off & Play")}</span>
                  <span className="lab-badge ok">{t("Recommended")}</span>
                </span>
                <span className="prelaunch-warn-action-sub">
                  {t("Series S 1080p, Ray Tracing Off, and Auto Stream Budget (DXGI Smart Memory).")}
                </span>
              </button>

              <button
                type="button"
                className="prelaunch-warn-action-btn subtle"
                disabled={guardrailBusy}
                onClick={async () => {
                  setGuardrailModal(null);
                  await executeLaunchPlay();
                }}
              >
                <span className="prelaunch-warn-action-title">
                  <span>{t("Launch Anyway")}</span>
                </span>
                <span className="prelaunch-warn-action-sub">
                  {t("Keep your current Ray Tracing / resolution settings (close background browsers to free VRAM).")}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {seriesXrtOffModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="series-x-rt-off-title"
          onClick={() => {
            if (!seriesXrtModalBusy) setSeriesXrtOffModalOpen(false);
          }}
        >
          <div
            className="modal-dialog prelaunch-warn-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="prelaunch-warn-head">
              <div className="prelaunch-warn-title-wrap">
                <AlertTriangle size={22} strokeWidth={2.1} className="prelaunch-warn-icon" />
                <div>
                  <h2 id="series-x-rt-off-title" className="modal-title">
                    {t("Series X + RT Off causes white/blue overexposure")}
                  </h2>
                  <p className="modal-desc" style={{ marginTop: 4 }}>
                    {tn(
                      "On {v200}, launching with {console} and {rt} (including the PortWatch Normal preset) currently causes severe white/blue overexposure until {v201} ships. Choose how you want to launch:",
                      {
                        v200: <strong>MiniXS v2.0.0</strong>,
                        console: <strong>{t("Console = Series X")}</strong>,
                        rt: <strong>{t("Ray Tracing = Off")}</strong>,
                        v201: <strong>MiniXS v2.0.1</strong>,
                      }
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                disabled={seriesXrtModalBusy}
                onClick={() => setSeriesXrtOffModalOpen(false)}
                title={t("Cancel launch")}
                aria-label={t("Cancel launch")}
              >
                <X size={15} />
              </button>
            </div>

            <div className="prelaunch-warn-actions">
              <button
                type="button"
                className="prelaunch-warn-action-btn recommended"
                disabled={seriesXrtModalBusy}
                onClick={handleSeriesXModalSwitchSeriesS}
              >
                <span className="prelaunch-warn-action-title">
                  <span>{t("Switch to Series S (RT Off)")}</span>
                  <span className="lab-badge ok">{t("Recommended")}</span>
                </span>
                <span className="prelaunch-warn-action-sub">
                  {t("Avoids overexposure completely with clean lighting and lower VRAM usage.")}
                </span>
              </button>

              <button
                type="button"
                className="prelaunch-warn-action-btn"
                disabled={seriesXrtModalBusy || !state.hardware.gpu.supports_dxr11}
                onClick={handleSeriesXModalEnableHwRt}
                title={
                  state.hardware.gpu.supports_dxr11
                    ? t("Enable Hardware RT (DXR 1.1) on Series X and launch")
                    : t("Requires a DXR 1.1 GPU (NVIDIA RTX, AMD RDNA 2+, or Intel Arc)")
                }
              >
                <span className="prelaunch-warn-action-title">
                  <span>{t("Enable HW RT On (Series X)")}</span>
                  {state.config.active_profile_id === "portwatch-lab" && (
                    <span className="lab-badge warn">{t("Switches to Lab RT On")}</span>
                  )}
                </span>
                <span className="prelaunch-warn-action-sub">
                  {state.hardware.gpu.supports_dxr11
                    ? t("Full Series X RTGI indirect lighting (~270 MB VRAM, no overexposure).")
                    : t("Unavailable — detected GPU does not report DXR 1.1 Hardware RT support.")}
                </span>
              </button>

              <button
                type="button"
                className="prelaunch-warn-action-btn danger-ghost"
                disabled={seriesXrtModalBusy}
                onClick={handleSeriesXModalLaunchAnyway}
              >
                <span className="prelaunch-warn-action-title">{t("Launch Anyway")}</span>
                <span className="prelaunch-warn-action-sub">
                  {t("Proceed with Series X + RT Off (expect white/blue overexposure on v2.0.0).")}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {whatsNewTab && (
        <WhatsNewModal
          initialTab={whatsNewTab}
          launcherVersion={state.launcher_version}
          latestLauncherRelease={latestLauncherRelease}
          activeBuild={activeBuild ?? null}
          latestMiniViRelease={latestMiniViRelease}
          hasUnreadLauncher={hasUnreadLauncher}
          hasUnreadMiniVi={hasUnreadMiniVi}
          onOpenExternalUrl={(url) => api.openExternalUrl(url).catch(() => {})}
          onClose={() => setWhatsNewTab(null)}
        />
      )}

      {perfLogShareTarget && (
        <PerfLogShareModal
          target={perfLogShareTarget}
          submitting={sharingPerfLog}
          error={perfLogShareError}
          onDismiss={() => {
            setPerfLogShareError(null);
            setPerfLogShareTarget(null);
          }}
          onDontAskAgain={async () => {
            try {
              const config = await api.setPerfLogShareMode("never");
              setState((prev) => (prev ? { ...prev, config } : prev));
              showToast(t("Won't ask again. You can still share manually from Logs or Lab Runs."));
            } catch (e) {
              const errMsg = e instanceof Error ? e.message : String(e);
              showToast(t("Could not save preference: {error}", { error: errMsg }), "error");
            } finally {
              setPerfLogShareError(null);
              setPerfLogShareTarget(null);
            }
          }}
          onShare={async (note, alwaysShare) => {
            if (perfLogShareLockRef.current) return;
            perfLogShareLockRef.current = true;
            setSharingPerfLog(true);
            setPerfLogShareError(null);
            try {
              const c = perfLogShareTarget.candidate;
              const targetLogPath = perfLogShareTarget.logPath ?? c?.log_path ?? null;
              const targetLabRunId = perfLogShareTarget.labRunId ?? c?.lab_run_id ?? null;
              const res = await api.sharePerformanceLog({
                log_path: targetLogPath,
                lab_run_id: targetLabRunId,
                note: note.trim() || null,
                always_share: alwaysShare,
                duration_secs: c?.duration_secs ?? null,
                avg_fps: c?.avg_fps ?? null,
                exit_status: c?.exit_status ?? null,
                crash_kind: c?.crash_kind ?? null,
                crash_sig: c?.crash_sig ?? null,
                minivi_version: c?.minivi_version ?? null,
                res: c?.res ?? null,
                rt_mode: c?.rt_mode ?? null,
                preset: c?.preset ?? null,
              });
              markLogKeyUploaded(res.log_key, targetLogPath, targetLabRunId);
              if (
                (!targetLogPath && !targetLabRunId) ||
                res.log_key?.toLowerCase().startsWith("live-session")
              ) {
                setLiveSessionUploaded(true);
              }
              if (alwaysShare) {
                setState((prev) =>
                  prev
                    ? {
                        ...prev,
                        config: { ...prev.config, perf_log_share_mode: "always" },
                      }
                    : prev
                );
              }
              showToast(res.message);
              setPerfLogShareError(null);
              setPerfLogShareTarget(null);
            } catch (e) {
              const errMsg = e instanceof Error ? e.message : String(e);
              setPerfLogShareError(errMsg);
              showToast(t("Could not share log: {error}", { error: errMsg }), "error");
            } finally {
              perfLogShareLockRef.current = false;
              setSharingPerfLog(false);
            }
          }}
        />
      )}

      {faqOpen && (
        <FaqModal
          onOpenExternalUrl={(url) => api.openExternalUrl(url).catch(() => {})}
          onClose={() => setFaqOpen(false)}
        />
      )}

      {launcherUpdateProgress && (
        <UpdaterSplashCard
          {...mapProgressToSplashProps(
            launcherUpdateProgress,
            state.launcher_version,
            launcherUpdate?.latest_version
          )}
        />
      )}

      {splashState !== "gone" && (
        <div
          className={`welcome-splash${splashState === "fading" ? " fading" : ""}`}
          aria-hidden={splashState === "fading"}
        >
          <h1 className="welcome-splash-text">{t("Welcome")}</h1>
        </div>
      )}
    </div>
  );
}
