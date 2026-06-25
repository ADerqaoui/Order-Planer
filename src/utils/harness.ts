import type { CableSpecRow, CatalogueItem, CatalogueVariant, PinoutRow } from "../types/catalogue";
import { findVariant, formatLength } from "./pricing";
import type { GraphNode } from "../components/harnessTypes";

export function optionLabel(catalogue: CatalogueItem[], variantId: string) {
  const match = findVariant(catalogue, variantId);
  if (!match) return "Unknown part";
  const length = formatLength(match.variant.lengthMm);
  return `${match.variant.partNumber}${length ? `, ${length}` : ""}`;
}

export function fallbackPinout(variant: CatalogueVariant): PinoutRow[] {
  return [
    { pinNumber: "1", pinName: "Signal +", terminalType: `${variant.partNumber} terminal` },
    { pinNumber: "2", pinName: "Signal -", terminalType: `${variant.partNumber} terminal` },
    { pinNumber: "3", pinName: "Shield / drain", terminalType: "Shield contact" },
    { pinNumber: "4", pinName: "Spare", terminalType: "Open cavity" },
  ];
}

export function fallbackCableSpec(variant: CatalogueVariant): CableSpecRow[] {
  return [
    { conductor: "1", colorCode: "White", cableType: variant.description, signalName: "Signal +", gauge: "0.35 mm2" },
    { conductor: "2", colorCode: "Blue", cableType: variant.description, signalName: "Signal -", gauge: "0.35 mm2" },
    { conductor: "Shield", colorCode: "Bare", cableType: "Shield/drain", signalName: "Shield" },
  ];
}

export function nodeCenter(node: GraphNode) {
  return { x: node.x + 74, y: node.y + 36 };
}

export function partPrice(catalogue: CatalogueItem[], variantId: string) {
  return findVariant(catalogue, variantId)?.variant.unitPrice ?? 0;
}

export function partTimeLead(catalogue: CatalogueItem[], variantId: string) {
  return findVariant(catalogue, variantId)?.variant.leadTimeDays ?? 0;
}

export function buildHarnessPalette(catalogue: CatalogueItem[]) {
  return catalogue.flatMap((item) =>
    item.variants.map((variant) => {
      const family = item.family.toLowerCase();
      const kind: GraphNode["kind"] =
        family.includes("cable") || family.includes("assembly") ? "cable" : "connector";
      return {
        id: variant.id,
        kind,
        family: item.family,
        label: `${variant.partNumber} - ${variant.label}`,
      };
    }),
  );
}
