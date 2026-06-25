export interface GraphNode {
  id: string;
  variantId: string;
  kind: "connector" | "cable";
  x: number;
  y: number;
  quantity: number;
}

export interface GraphConnection {
  id: string;
  connectorNodeId: string;
  cableNodeId: string;
  quantity: number;
}

export interface PendingConnection {
  nodeId?: string;
}

export type SelectedDetail = { nodeId: string };
