import { seedCatalogue } from "../data/seedCatalogue";
import { seedHistory } from "../data/seedHistory";
import { seedRigKits } from "../data/seedRigKits";
import type { CatalogueItem } from "../types/catalogue";
import type { ArchivedOrder, PlannerBackup } from "../types/order";
import type { RigKit } from "../types/rigKit";

const STORAGE_KEY = "rosenberg-parts-planner-v1";
const SCHEMA_VERSION = 1;

export interface PlannerData {
  catalogue: CatalogueItem[];
  rigKits: RigKit[];
  history: ArchivedOrder[];
}

export interface StorageSaveResult {
  ok: boolean;
  message?: string;
}

export const initialPlannerData: PlannerData = {
  catalogue: seedCatalogue,
  rigKits: seedRigKits,
  history: seedHistory,
};

export function loadPlannerData(): PlannerData {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return initialPlannerData;

  try {
    return normalizePlannerData(JSON.parse(stored) as Partial<PlannerData>);
  } catch {
    localStorage.setItem(`${STORAGE_KEY}-corrupt-${Date.now()}`, stored);
    localStorage.removeItem(STORAGE_KEY);
    return initialPlannerData;
  }
}

export function savePlannerData(data: PlannerData): StorageSaveResult {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizePlannerData(data)));
    return { ok: true };
  } catch (error) {
    console.warn("Rosenberg Parts Planner could not save local data.", error);
    return {
      ok: false,
      message:
        error instanceof DOMException && error.name === "QuotaExceededError"
          ? "Browser storage is full. Save a data file now, then reduce large photos or old history before closing the app."
          : "Browser could not save the latest changes. Save a data file before closing the app.",
    };
  }
}

export function makeBackup(data: PlannerData): PlannerBackup {
  return {
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    ...normalizePlannerData(data),
  };
}

export function estimateBackupSize(data: PlannerData) {
  return new Blob([JSON.stringify(makeBackup(data))]).size;
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function parseBackupWithMeta(raw: string): { data: PlannerData; exportedAt?: string } {
  const parsed = JSON.parse(raw) as PlannerBackup | (Partial<PlannerData> & { version?: number });
  if ("version" in parsed && parsed.version !== SCHEMA_VERSION) {
    throw new Error(`Unsupported data file version: ${parsed.version}.`);
  }
  if (!Array.isArray(parsed.catalogue) || !Array.isArray(parsed.rigKits)) {
    throw new Error("Backup file is not a Rosenberg Parts Planner v1 backup.");
  }
  return {
    data: normalizePlannerData(parsed),
    exportedAt: "exportedAt" in parsed && typeof parsed.exportedAt === "string" ? parsed.exportedAt : undefined,
  };
}

export function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function normalizePlannerData(data: Partial<PlannerData>): PlannerData {
  const catalogue = Array.isArray(data.catalogue) && data.catalogue.length ? data.catalogue : seedCatalogue;
  const variantIds = new Set(catalogue.flatMap((item) => item.variants.map((variant) => variant.id)));
  const rigKits = (Array.isArray(data.rigKits) && data.rigKits.length ? data.rigKits : seedRigKits).map((kit) => ({
    ...kit,
    parts: kit.parts.filter((part) => variantIds.has(part.variantId) && Number.isFinite(part.quantity) && part.quantity > 0),
  }));
  const history = (Array.isArray(data.history) ? data.history : []).map((order) => ({
    ...order,
    lines: order.lines.filter((line) => Number.isFinite(line.quantity) && line.quantity > 0),
  }));

  return { catalogue, rigKits, history };
}
