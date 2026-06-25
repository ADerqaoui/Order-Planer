export type OrderLineSource = "catalogue" | "kit";

export type OrderStatus =
  | "Draft"
  | "Sent to supplier"
  | "Waiting supplier"
  | "Completed"
  | "Archived";

export interface OrderMeta {
  requester: string;
  team: string;
  jiraTicket: string;
  rigReference: string;
  notes: string;
}

export interface OrderLine {
  lineId: string;
  source: OrderLineSource;
  itemId: string;
  itemLabel: string;
  partNumber: string;
  description: string;
  quantity: number;
  unitPrice: number | null;
  leadTimeDays: number | null;
  supplier: string;
  drawingRef: string;
  notes?: string;
  kitId?: string;
}

export interface ArchivedOrder {
  id: string;
  orderId: string;
  exportDate: string;
  status: OrderStatus;
  meta: OrderMeta;
  lines: OrderLine[];
  totalPrice: number;
  worstLeadTimeDays: number;
}

export interface PlannerBackup {
  version: 1;
  exportedAt: string;
  catalogue: import("./catalogue").CatalogueItem[];
  rigKits: import("./rigKit").RigKit[];
  history: ArchivedOrder[];
}
