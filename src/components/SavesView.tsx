import { FolderOpen, RefreshCw, RotateCcw, Save, Trash2, Upload } from "lucide-react";
import { intlLocale, t, tn } from "../i18n";

import type { LaunchSettings, SaveBackupInfo, SaveFolderInfo } from "../types/launcher";

interface SavesViewProps {
  settings: LaunchSettings;
  defaultDataDir: string;
  saveFolders: SaveFolderInfo[];
  saveBackups: SaveBackupInfo[];
  saveBackupBusy: boolean;
  isBusyRunning: boolean;
  onSelectSaveDir: (dataDir: string | null) => void;
  onPickDataDir: () => void;
  onRefreshSaveFolders: () => void;
  onCreateSaveBackup: () => void;
  onRestoreSaveBackup: (backupId: string) => void;
  onImportSaveFolder: () => void;
  onDeleteSaveBackup: (backupId: string) => void;
  onOpenSavesFolder: () => void;
}

function formatSaveModified(folder: SaveFolderInfo): string {
  if (!folder.exists || folder.modified_epoch_secs === 0) {
    return t("Not created yet");
  }
  const dateStr = new Date(folder.modified_epoch_secs * 1000).toLocaleString(intlLocale(), {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return folder.file_count === 1
    ? t("Modified {date} · {count} file", { date: dateStr, count: folder.file_count })
    : t("Modified {date} · {count} files", { date: dateStr, count: folder.file_count });
}

export function SavesView({
  settings,
  defaultDataDir,
  saveFolders,
  saveBackups,
  saveBackupBusy,
  isBusyRunning,
  onSelectSaveDir,
  onPickDataDir,
  onRefreshSaveFolders,
  onCreateSaveBackup,
  onRestoreSaveBackup,
  onImportSaveFolder,
  onDeleteSaveBackup,
  onOpenSavesFolder,
}: SavesViewProps) {
  const activePath = settings.data_dir ?? defaultDataDir;
  const activeFolder = saveFolders.find(
    (f) => f.path.toLowerCase() === activePath.toLowerCase()
  );
  const isEmptyCustom =
    Boolean(settings.data_dir) &&
    (!activeFolder || !activeFolder.exists || activeFolder.file_count === 0);

  return (
    <div className="view-pad">
      {/* Header + Quick Actions Toolbar */}
      <div className="view-head" style={{ flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 className="view-title" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Save size={17} strokeWidth={1.9} />
            <span>{t("Saves")}</span>
          </h1>
          <p className="view-sub">
            {tn(
              "Open your active save folder, switch local save profiles, or take 1-click timestamped backups of your {id} save storage.",
              { id: <span className="mono">00000000-0000-0000-0000-00007952987a</span> }
            )}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn btn-primary"
            disabled={saveBackupBusy}
            onClick={onCreateSaveBackup}
            title={t("Copy your current local save files into a timestamped backup folder")}
          >
            <Save size={14} />
            <span>{saveBackupBusy ? t("Working...") : t("Quick Backup")}</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={onOpenSavesFolder}
            title={t("Open active saves folder in Windows Explorer")}
          >
            <FolderOpen size={14} />
            <span>{t("Open Saves Folder")}</span>
          </button>
          <button
            type="button"
            className="btn"
            disabled={saveBackupBusy || isBusyRunning}
            onClick={onImportSaveFolder}
            title={t("Import one of your own local save folders into the active save directory (auto-backs up current saves first)")}
          >
            <Upload size={14} />
            <span>{t("Import Folder...")}</span>
          </button>
          <button
            type="button"
            className="btn"
            onClick={onRefreshSaveFolders}
            title={t("Rescan local save folders")}
          >
            <RefreshCw size={14} />
            <span>{t("Rescan")}</span>
          </button>
        </div>
      </div>

      {/* Active Save Directory */}
      <section className="section-block">
        <h2 className="section-heading">{t("Active Save Directory")}</h2>
        <div className="flat-list">
          <div className="flat-row" style={{ alignItems: "flex-start" }}>
            <div className="flat-row-main">
              <span className="flat-row-title">
                {tn("Save Profile Folder ({var})", { var: <span className="mono">LARP_DATA_DIR</span> })}
              </span>
              <span className="flat-row-sub">
                {tn("Defaults to {dir} so saves carry over automatically across MiniXS updates.", {
                  dir: <span className="mono">{defaultDataDir}</span>,
                })}
              </span>
              <span className="flat-row-sub mono" style={{ marginTop: 3 }}>
                {activePath}
                {activeFolder ? ` · ${formatSaveModified(activeFolder)}` : ""}
              </span>
              {isEmptyCustom && (
                <span className="flat-row-sub" style={{ marginTop: 4, color: "var(--warn)" }}>
                  {tn(
                    "This custom save folder currently has no save files — click {reset} for default saves, or use {import} to copy your existing saves in.",
                    {
                      reset: <strong>{t("Reset")}</strong>,
                      import: <strong>{t("Import Folder...")}</strong>,
                    }
                  )}
                </span>
              )}
            </div>

            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", flexShrink: 0 }}>
              <select
                aria-label={t("Save Profile Folder")}
                className="select"
                style={{ maxWidth: 260 }}
                value={settings.data_dir ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  onSelectSaveDir(val === "" ? null : val);
                }}
              >
                {saveFolders.map((folder) => (
                  <option
                    key={folder.path}
                    value={folder.is_default ? "" : folder.path}
                  >
                    {folder.label} — {formatSaveModified(folder)}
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
                  onClick={() => onSelectSaveDir(null)}
                  title={t("Reset to {dir}", { dir: defaultDataDir })}
                >
                  {t("Reset")}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Local Save Backups */}
      <section className="section-block">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <h2 className="section-heading" style={{ margin: 0 }}>
            {t("Local Save Backups ({count})", { count: saveBackups.length })}
          </h2>
          <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
            {t("Restoring or importing automatically backs up your current saves first.")}
          </span>
        </div>

        <div className="flat-list">
          {saveBackups.length === 0 ? (
            <div className="flat-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: 6, padding: "16px 14px" }}>
              <span className="flat-row-title">{t("No local save backups yet")}</span>
              <span className="flat-row-sub">
                {tn(
                  "Click {quickBackup} above before trying mods, switching builds, or testing new settings to snapshot your save files safely on disk.",
                  { quickBackup: <strong>{t("Quick Backup")}</strong> }
                )}
              </span>
            </div>
          ) : (
            saveBackups.map((b) => {
              const dateLabel =
                b.created_epoch_secs > 0
                  ? new Date(b.created_epoch_secs * 1000).toLocaleString(intlLocale(), {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "";
              const kb = Math.max(1, Math.round(b.total_bytes / 1024));
              return (
                <div key={b.id} className="flat-row">
                  <div className="flat-row-main">
                    <span className="flat-row-title">{b.label}</span>
                    <span className="flat-row-sub mono">
                      {dateLabel ? `${dateLabel} · ` : ""}
                      {b.file_count === 1
                        ? t("{count} file", { count: b.file_count })
                        : t("{count} files", { count: b.file_count })}{" "}
                      · {kb} KB
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="btn"
                      style={{ height: 27, padding: "0 10px", fontSize: 11.5 }}
                      disabled={saveBackupBusy || isBusyRunning}
                      onClick={() => onRestoreSaveBackup(b.id)}
                      title={t("Restore this backup into your active save directory (creates a pre-restore safety backup first)")}
                    >
                      <RotateCcw size={12} />
                      <span>{t("Restore")}</span>
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      disabled={saveBackupBusy}
                      onClick={() => onDeleteSaveBackup(b.id)}
                      title={t("Delete this local backup")}
                      aria-label={t("Delete save backup {label}", { label: b.label })}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
