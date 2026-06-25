import type { ArchivedOrder } from "../types/order";

export const seedHistory: ArchivedOrder[] = [
  {
    id: "hist-demo-001",
    orderId: "RPP-2026-0001",
    exportDate: "2026-05-28T09:30:00.000Z",
    status: "Completed",
    meta: {
      requester: "Anna Lind",
      team: "Rig Lab",
      jiraTicket: "RIG-4182",
      rigReference: "V45-HIL-ADAS-02",
      notes: "Initial V45 bench refresh.",
    },
    totalPrice: 978,
    worstLeadTimeDays: 24,
    lines: [
      {
        lineId: "demo-line-1",
        source: "kit",
        itemId: "kit-v45",
        itemLabel: "V45 rig kit",
        partNumber: "KIT-V45",
        description: "V45 rig kit bundle",
        quantity: 1,
        unitPrice: 978,
        leadTimeDays: 24,
        supplier: "Mixed approved suppliers",
        drawingRef: "KIT-V45-1.3",
      },
    ],
  },
];
