import { useEffect, useMemo, useState } from "react";
import { AppShell } from "./components/AppShell";
import { CatalogueBrowser } from "./components/CatalogueBrowser";
import { DashboardSummary } from "./components/DashboardSummary";
import { HarnessBuilder } from "./components/HarnessBuilder";
import { HistoryPage } from "./components/HistoryPage";
import { ImportExportPanel } from "./components/ImportExportPanel";
import { OrderPreview } from "./components/OrderPreview";
import { RigKitSection } from "./components/RigKitSection";
import type { CatalogueItem } from "./types/catalogue";
import type { OrderLine, OrderMeta, OrderStatus } from "./types/order";
import type { RigKit } from "./types/rigKit";
import { buildArchive, exportOrderWorkbook, makeOrderId } from "./utils/excelExport";
import { findVariant, kitToLine, orderTotal, variantToLine, worstLeadTime } from "./utils/pricing";
import { loadPlannerData, savePlannerData, type PlannerData } from "./utils/storage";
import { validateOrder } from "./utils/validation";

const emptyMeta: OrderMeta = {
  requester: "Rig Lab",
  team: "Connectivity",
  jiraTicket: "",
  rigReference: "",
  notes: "",
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"planner" | "harness" | "history">("planner");
  const [data, setData] = useState<PlannerData>(() => loadPlannerData());
  const [lineQuantities, setLineQuantities] = useState<Record<string, number>>({});
  const [meta, setMeta] = useState<OrderMeta>(emptyMeta);
  const [notice, setNotice] = useState("");
  const [storageIssue, setStorageIssue] = useState("");

  useEffect(() => {
    const result = savePlannerData(data);
    setStorageIssue(result.ok ? "" : result.message ?? "Browser could not save the latest changes.");
  }, [data]);

  const lines = useMemo(() => {
    const nextLines: OrderLine[] = [];

    Object.entries(lineQuantities).forEach(([key, quantity]) => {
      if (quantity <= 0) return;
      if (key.startsWith("cat:")) {
        const variantId = key.replace("cat:", "");
        const match = findVariant(data.catalogue, variantId);
        if (match) nextLines.push(variantToLine(match.item, match.variant, quantity));
      }
      if (key.startsWith("kit:")) {
        const kitId = key.replace("kit:", "");
        const kit = data.rigKits.find((entry) => entry.id === kitId);
        if (kit) nextLines.push(kitToLine(data.catalogue, kit, quantity));
      }
    });

    return nextLines;
  }, [data.catalogue, data.rigKits, lineQuantities]);

  const validation = useMemo(() => validateOrder(lines, meta), [lines, meta]);

  function setQuantity(lineId: string, quantity: number) {
    setLineQuantities((current) => {
      const next = { ...current };
      if (quantity <= 0) {
        delete next[lineId];
      } else {
        next[lineId] = quantity;
      }
      return next;
    });
  }

  function saveCatalogueItem(item: CatalogueItem) {
    setData((current) => {
      const exists = current.catalogue.some((entry) => entry.id === item.id);
      const previous = current.catalogue.find((entry) => entry.id === item.id);
      const nextVariantIds = new Set(item.variants.map((variant) => variant.id));
      return {
        ...current,
        catalogue: exists
          ? current.catalogue.map((entry) => (entry.id === item.id ? item : entry))
          : [item, ...current.catalogue],
        rigKits: previous
          ? current.rigKits.map((kit) => ({
              ...kit,
              parts: kit.parts.filter(
                (part) =>
                  !previous.variants.some((variant) => variant.id === part.variantId) ||
                  nextVariantIds.has(part.variantId),
              ),
            }))
          : current.rigKits,
      };
    });
    setLineQuantities((current) => {
      const next = { ...current };
      const nextVariantIds = new Set(item.variants.map((variant) => `cat:${variant.id}`));
      Object.keys(next).forEach((key) => {
        if (key.startsWith("cat:") && !nextVariantIds.has(key) && data.catalogue.some((entry) => entry.id === item.id)) {
          const belongsToItem = data.catalogue
            .find((entry) => entry.id === item.id)
            ?.variants.some((variant) => `cat:${variant.id}` === key);
          if (belongsToItem) delete next[key];
        }
      });
      return next;
    });
    setNotice(`${item.partNumber} saved to the catalogue.`);
  }

  function deleteCatalogueItem(itemId: string) {
    const item = data.catalogue.find((entry) => entry.id === itemId);
    if (!item) return;
    const variantIds = new Set(item.variants.map((variant) => variant.id));

    setData((current) => ({
      ...current,
      catalogue: current.catalogue.filter((entry) => entry.id !== itemId),
      rigKits: current.rigKits.map((kit) => ({
        ...kit,
        parts: kit.parts.filter((part) => !variantIds.has(part.variantId)),
      })),
    }));
    setLineQuantities((current) => {
      const next = { ...current };
      variantIds.forEach((variantId) => delete next[`cat:${variantId}`]);
      return next;
    });
    setNotice(`${item.partNumber} deleted from the catalogue.`);
  }

  function saveRigKit(kit: RigKit) {
    setData((current) => {
      const exists = current.rigKits.some((entry) => entry.id === kit.id);
      return {
        ...current,
        rigKits: exists
          ? current.rigKits.map((entry) => (entry.id === kit.id ? kit : entry))
          : [kit, ...current.rigKits],
      };
    });
    setNotice(`${kit.name} saved.`);
  }

  function deleteRigKit(kitId: string) {
    const kit = data.rigKits.find((entry) => entry.id === kitId);
    setData((current) => ({ ...current, rigKits: current.rigKits.filter((entry) => entry.id !== kitId) }));
    setLineQuantities((current) => {
      const next = { ...current };
      delete next[`kit:${kitId}`];
      return next;
    });
    setNotice(`${kit?.name ?? "Rig kit"} deleted.`);
  }

  function exportOrder() {
    const result = validateOrder(lines, meta);
    if (!result.ok) {
      setNotice(`Export blocked: ${result.messages[0]}`);
      return;
    }

    const orderId = makeOrderId(data.history.length);
    try {
      exportOrderWorkbook(orderId, meta, lines);
      const archive = buildArchive(orderId, meta, lines);
      setData((current) => ({ ...current, history: [archive, ...current.history] }));
      setLineQuantities({});
      setMeta(emptyMeta);
      setNotice(`${orderId} exported to Excel and saved as Draft in History. Update the status when the real order is sent or done.`);
    } catch (error) {
      setNotice(`Excel export failed: ${error instanceof Error ? error.message : "Browser blocked the download."}`);
    }
  }

  function reorder(orderId: string) {
    const order = data.history.find((entry) => entry.orderId === orderId);
    if (!order) return;
    const quantities: Record<string, number> = {};
    order.lines.forEach((line) => {
      const key = line.source === "kit" ? `kit:${line.itemId}` : `cat:${line.itemId}`;
      quantities[key] = line.quantity;
    });
    setLineQuantities(quantities);
    setMeta({
      ...order.meta,
      jiraTicket: "",
      notes: `Reorder from ${order.orderId}. ${order.meta.notes}`.trim(),
    });
    setActiveTab("planner");
    setNotice(`Draft created from ${order.orderId}. Add a Jira ticket before export.`);
  }

  function updateHistoryStatus(orderId: string, status: OrderStatus) {
    setData((current) => ({
      ...current,
      history: current.history.map((order) => (order.orderId === orderId ? { ...order, status } : order)),
    }));
    setNotice(`${orderId} status changed to ${status}.`);
  }

  return (
    <AppShell activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === "planner" ? (
        <>
          <DashboardSummary
            lineCount={lines.length}
            total={orderTotal(lines)}
            leadTime={worstLeadTime(lines)}
            validationOk={validation.ok}
          />
          {notice ? <div className="notice">{notice}</div> : null}
          {storageIssue ? <div className="notice dangerNotice">{storageIssue}</div> : null}
          <main className="plannerGrid">
            <section className="leftColumn">
              <RigKitSection
                catalogue={data.catalogue}
                kits={data.rigKits}
                quantities={lineQuantities}
                onQuantityChange={setQuantity}
                onKitSave={saveRigKit}
                onKitDelete={deleteRigKit}
              />
              <CatalogueBrowser
                catalogue={data.catalogue}
                quantities={lineQuantities}
                onQuantityChange={setQuantity}
                onItemSave={saveCatalogueItem}
                onItemDelete={deleteCatalogueItem}
              />
            </section>
            <aside className="rightColumn">
              <OrderPreview
                meta={meta}
                onMetaChange={setMeta}
                lines={lines}
                validation={validation}
                onQuantityChange={setQuantity}
                onExport={exportOrder}
              />
              <ImportExportPanel data={data} onImport={setData} />
            </aside>
          </main>
        </>
      ) : activeTab === "harness" ? (
        <HarnessBuilder catalogue={data.catalogue} onSaveKit={saveRigKit} />
      ) : (
        <HistoryPage
          history={data.history}
          onReorder={reorder}
          onExportCopy={(order) => exportOrderWorkbook(order.orderId, order.meta, order.lines)}
          onStatusChange={updateHistoryStatus}
        />
      )}
    </AppShell>
  );
}
