export type ItemFamily =
  | "HFM cable"
  | "HFM connector"
  | "H-MTD cable"
  | "H-MTD connector"
  | "Fakra adapter"
  | "Ethernet assembly";

export interface CatalogueVariant {
  id: string;
  label: string;
  partNumber: string;
  description: string;
  lengthMm?: number;
  supplier: string;
  unitPrice: number | null;
  leadTimeDays: number | null;
  drawingRef: string;
  notes?: string;
  pinout?: PinoutRow[];
  cableSpec?: CableSpecRow[];
}

export interface CatalogueItem {
  id: string;
  family: ItemFamily;
  partNumber: string;
  description: string;
  supplier: string;
  unitPrice: number | null;
  leadTimeDays: number | null;
  drawingRef: string;
  imageLabel: string;
  imageDataUrl?: string;
  variants: CatalogueVariant[];
}

export interface PinoutRow {
  pinNumber: string;
  pinName: string;
  terminalType: string;
}

export interface CableSpecRow {
  conductor: string;
  colorCode: string;
  cableType: string;
  signalName: string;
  gauge?: string;
}
