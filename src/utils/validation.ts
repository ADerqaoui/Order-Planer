import type { OrderLine, OrderMeta } from "../types/order";

export interface ValidationIssue {
  id: string;
  scope: "order" | "line";
  field: string;
  label: string;
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  messages: string[];
  issues: ValidationIssue[];
}

export function validateOrder(lines: OrderLine[], meta: OrderMeta): ValidationResult {
  const issues: ValidationIssue[] = [];

  function addIssue(issue: ValidationIssue) {
    issues.push(issue);
  }

  if (lines.length === 0) {
    addIssue({
      id: "order-lines",
      scope: "order",
      field: "Order lines",
      label: "Order",
      message: "Add at least one catalogue item or rig kit.",
    });
  }
  if (!meta.requester.trim()) {
    addIssue({
      id: "meta-requester",
      scope: "order",
      field: "Requester",
      label: "Order",
      message: "Requester is required.",
    });
  }
  if (!meta.jiraTicket.trim()) {
    addIssue({
      id: "meta-jira",
      scope: "order",
      field: "Jira ticket",
      label: "Order",
      message: "Jira ticket is required.",
    });
  }

  lines.forEach((line, index) => {
    const label = `${index + 1}. ${line.description}`;
    if (!Number.isFinite(line.quantity) || line.quantity <= 0) {
      addIssue({
        id: `${line.lineId}-quantity`,
        scope: "line",
        field: "Quantity",
        label,
        message: "Quantity must be greater than zero.",
      });
    }
    if (line.unitPrice === null || !Number.isFinite(line.unitPrice)) {
      addIssue({
        id: `${line.lineId}-price`,
        scope: "line",
        field: "Price",
        label,
        message: "Price is missing.",
      });
    }
    if (line.leadTimeDays === null || !Number.isFinite(line.leadTimeDays)) {
      addIssue({
        id: `${line.lineId}-time-lead`,
        scope: "line",
        field: "Time lead",
        label,
        message: "Time lead is missing.",
      });
    }
    if (!line.supplier.trim()) {
      addIssue({
        id: `${line.lineId}-supplier`,
        scope: "line",
        field: "Supplier",
        label,
        message: "Supplier is missing.",
      });
    }
    if (!line.partNumber.trim()) {
      addIssue({
        id: `${line.lineId}-part-number`,
        scope: "line",
        field: "Part number",
        label,
        message: "Part number is missing.",
      });
    }
    if (!line.drawingRef.trim()) {
      addIssue({
        id: `${line.lineId}-drawing-ref`,
        scope: "line",
        field: "Drawing/reference",
        label,
        message: "Drawing/reference is missing.",
      });
    }
  });

  return { ok: issues.length === 0, messages: issues.map((issue) => `${issue.label}: ${issue.message}`), issues };
}
