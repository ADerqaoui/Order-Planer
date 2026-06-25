import type { ChangeEvent } from "react";
import { useState } from "react";
import type { PlannerData } from "../utils/storage";
import { downloadJson, estimateBackupSize, formatBytes, makeBackup, parseBackupWithMeta } from "../utils/storage";

interface ImportExportPanelProps {
  data: PlannerData;
  onImport: (data: PlannerData) => void;
}

export function ImportExportPanel({ data, onImport }: ImportExportPanelProps) {
  const [message, setMessage] = useState("");
  const [pendingImport, setPendingImport] = useState<PlannerData | null>(null);
  const [pendingFileName, setPendingFileName] = useState("");
  const [pendingExportedAt, setPendingExportedAt] = useState("");
  const [importMode, setImportMode] = useState<"replace" | "merge">("replace");
  const backupSize = estimateBackupSize(data);
  const sizeLevel = backupSize > 4_000_000 ? "danger" : backupSize > 2_000_000 ? "warn" : "ok";

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    try {
      const file = event.target.files?.[0];
      if (!file) return;
      const raw = await file.text();
      const parsed = parseBackupWithMeta(raw);
      setPendingImport(parsed.data);
      setPendingFileName(file.name);
      setPendingExportedAt(parsed.exportedAt ?? "");
      setMessage(`Preview loaded: ${file.name}. Confirm to replace current local data.`);
      event.target.value = "";
    } catch (error) {
      setMessage(`Import failed: ${error instanceof Error ? error.message : "Could not read the selected file."}`);
      event.target.value = "";
    }
  }

  function exportBackup() {
    try {
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      downloadJson(`rosenberg-parts-planner-data-${stamp}.json`, makeBackup(data));
      setMessage("Data file download started.");
    } catch (error) {
      setMessage(`Export failed: ${error instanceof Error ? error.message : "Browser blocked the download."}`);
    }
  }

  return (
    <section className="panel backupPanel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Portable data</p>
          <h2>Backup</h2>
        </div>
      </div>
      <div className="backupActions">
        <button type="button" onClick={exportBackup}>
          Save Data File
        </button>
        <label className="fileButton">
          Upload / Update Data
          <input type="file" accept="application/json" onChange={importBackup} />
        </label>
      </div>
      <div className={`backupSize ${sizeLevel}`}>
        <strong>Current data file size</strong>
        <span>{formatBytes(backupSize)}</span>
        {sizeLevel === "warn" ? <p>Data is getting large. Consider smaller photos or archiving old history.</p> : null}
        {sizeLevel === "danger" ? <p>Data is large and may slow saving/loading in some browsers.</p> : null}
      </div>
      <p className="backupMessage">
        Data is stored in this browser. Save a data file before changing computer, browser, or clearing cache.
      </p>
      {pendingImport ? (
        <div className="importPreview">
          <strong>Import preview</strong>
          <span>{pendingFileName}</span>
          {pendingExportedAt ? <span>Saved {new Date(pendingExportedAt).toLocaleString()}</span> : null}
          <label>
            Import mode
            <select value={importMode} onChange={(event) => setImportMode(event.target.value as "replace" | "merge")}>
              <option value="replace">Replace all local data</option>
              <option value="merge">Merge safe by ID</option>
            </select>
          </label>
          <dl>
            <div>
              <dt>Catalogue items</dt>
              <dd>{pendingImport.catalogue.length}</dd>
            </div>
            <div>
              <dt>Rig kits</dt>
              <dd>{pendingImport.rigKits.length}</dd>
            </div>
            <div>
              <dt>History orders</dt>
              <dd>{pendingImport.history.length}</dd>
            </div>
          </dl>
          <div className="rowTools">
            <button
              type="button"
              onClick={() => {
                const nextData = importMode === "replace" ? pendingImport : mergePlannerData(data, pendingImport);
                onImport(nextData);
                setMessage(
                  importMode === "replace"
                    ? `Imported data file: ${pendingFileName}`
                    : `Merged data file: ${pendingFileName}`,
                );
                setPendingImport(null);
                setPendingFileName("");
                setPendingExportedAt("");
              }}
            >
              Confirm {importMode === "replace" ? "replace" : "merge"}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingImport(null);
                setPendingFileName("");
                setPendingExportedAt("");
                setMessage("Import cancelled. Current local data was not changed.");
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
      {message ? <p className="backupMessage">{message}</p> : null}
    </section>
  );
}

function mergePlannerData(current: PlannerData, incoming: PlannerData): PlannerData {
  return {
    catalogue: mergeById(current.catalogue, incoming.catalogue),
    rigKits: mergeById(current.rigKits, incoming.rigKits),
    history: mergeById(current.history, incoming.history),
  };
}

function mergeById<T extends { id: string }>(current: T[], incoming: T[]) {
  const merged = new Map<string, T>();
  current.forEach((entry) => merged.set(entry.id, entry));
  incoming.forEach((entry) => merged.set(entry.id, entry));
  return Array.from(merged.values());
}
