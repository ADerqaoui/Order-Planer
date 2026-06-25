import * as XLSX from "xlsx";
import type { ArchivedOrder, OrderLine, OrderMeta } from "../types/order";
import { lineTotal, orderTotal, worstLeadTime } from "./pricing";

function orderRows(orderId: string, meta: OrderMeta, lines: OrderLine[]) {
  const today = new Date().toISOString().slice(0, 10);
  return lines.map((line) => ({
    "Order ID": orderId,
    Date: today,
    Requester: meta.requester,
    Team: meta.team,
    "Jira ticket": meta.jiraTicket,
    "Rig reference": meta.rigReference,
    "Item/Kit ID": line.itemId,
    "Line source": line.source,
    "Part number": line.partNumber,
    Description: line.description,
    Quantity: line.quantity,
    "Unit price": line.unitPrice ?? "",
    "Total price": lineTotal(line),
    "Time lead": line.leadTimeDays ?? "",
    Supplier: line.supplier,
    "Drawing/reference": line.drawingRef,
    Notes: line.notes ?? meta.notes,
  }));
}

export function makeOrderId(historyCount: number) {
  const year = new Date().getFullYear();
  return `RPP-${year}-${String(historyCount + 1).padStart(4, "0")}`;
}

export function buildArchive(orderId: string, meta: OrderMeta, lines: OrderLine[]): ArchivedOrder {
  return {
    id: crypto.randomUUID(),
    orderId,
    exportDate: new Date().toISOString(),
    status: "Draft",
    meta,
    lines,
    totalPrice: orderTotal(lines),
    worstLeadTimeDays: worstLeadTime(lines),
  };
}

function downloadWorkbook(workbook: XLSX.WorkBook, filename: string) {
  const bytes = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([bytes], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildTemplateSummary(orderId: string, meta: OrderMeta, lines: OrderLine[]) {
  const today = new Date().toISOString().slice(0, 10);
  const rows: Array<Array<string | number>> = [
    ["", "ORDER SUMMARY", "", "", "", "", ""],
    [],
    ["Order Reference", "Description", "Qty", "Unit Price (SEK)", "Total Price (SEK)", "Responsable", "Date"],
    ...lines.map((line) => [
      orderId,
      line.description,
      line.quantity,
      line.unitPrice ?? 0,
      lineTotal(line),
      meta.requester,
      today,
    ]),
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }];
  worksheet["!cols"] = [
    { wch: 22 },
    { wch: 44 },
    { wch: 10 },
    { wch: 18 },
    { wch: 18 },
    { wch: 24 },
    { wch: 16 },
  ];
  worksheet["!rows"] = [{ hpt: 34 }, { hpt: 18 }, { hpt: 22 }];
  return worksheet;
}

export function exportOrderWorkbook(orderId: string, meta: OrderMeta, lines: OrderLine[]) {
  const workbook = XLSX.utils.book_new();
  const rows = orderRows(orderId, meta, lines);
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const summary = XLSX.utils.json_to_sheet([
    {
      "Order ID": orderId,
      Requester: meta.requester,
      Team: meta.team,
      "Jira ticket": meta.jiraTicket,
      "Rig reference": meta.rigReference,
      "Line count": lines.length,
      "Total price": orderTotal(lines),
      "Worst time lead": worstLeadTime(lines),
      Notes: meta.notes,
    },
  ]);

  XLSX.utils.book_append_sheet(workbook, buildTemplateSummary(orderId, meta, lines), "Order Summary");
  XLSX.utils.book_append_sheet(workbook, summary, "Order Metadata");
  XLSX.utils.book_append_sheet(workbook, worksheet, "Order Lines Detail");
  downloadWorkbook(workbook, `${orderId}.xlsx`);
}
