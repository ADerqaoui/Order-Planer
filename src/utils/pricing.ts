import type { CatalogueItem, CatalogueVariant } from "../types/catalogue";
import type { OrderLine } from "../types/order";
import type { RigKit } from "../types/rigKit";

export const currency = new Intl.NumberFormat("en-SE", {
  style: "currency",
  currency: "SEK",
  maximumFractionDigits: 0,
});

export function formatLength(lengthMm?: number) {
  if (!lengthMm) return "";
  const meters = lengthMm / 1000;
  return `${Number.isInteger(meters) ? meters.toFixed(0) : meters.toFixed(2)} m`;
}

export function findVariant(catalogue: CatalogueItem[], variantId: string) {
  for (const item of catalogue) {
    const variant = item.variants.find((entry) => entry.id === variantId);
    if (variant) {
      return { item, variant };
    }
  }
  return null;
}

export function lineTotal(line: Pick<OrderLine, "quantity" | "unitPrice">) {
  return (line.unitPrice ?? 0) * line.quantity;
}

export function orderTotal(lines: OrderLine[]) {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}

export function worstLeadTime(lines: OrderLine[]) {
  return lines.reduce((max, line) => Math.max(max, line.leadTimeDays ?? 0), 0);
}

export function kitPartLines(catalogue: CatalogueItem[], kit: RigKit) {
  return kit.parts
    .map((part) => {
      const match = findVariant(catalogue, part.variantId);
      if (!match) return null;
      return { ...match, quantity: part.quantity };
    })
    .filter(Boolean) as Array<{
    item: CatalogueItem;
    variant: CatalogueVariant;
    quantity: number;
  }>;
}

export function kitTotal(catalogue: CatalogueItem[], kit: RigKit) {
  return kitPartLines(catalogue, kit).reduce(
    (sum, part) => sum + (part.variant.unitPrice ?? 0) * part.quantity,
    0,
  );
}

export function kitLeadTime(catalogue: CatalogueItem[], kit: RigKit) {
  return kitPartLines(catalogue, kit).reduce(
    (max, part) => Math.max(max, part.variant.leadTimeDays ?? 0),
    0,
  );
}

export function variantToLine(
  item: CatalogueItem,
  variant: CatalogueVariant,
  quantity: number,
): OrderLine {
  return {
    lineId: `cat:${variant.id}`,
    source: "catalogue",
    itemId: variant.id,
    itemLabel: item.family,
    partNumber: variant.partNumber,
    description: variant.description,
    quantity,
    unitPrice: variant.unitPrice,
    leadTimeDays: variant.leadTimeDays,
    supplier: variant.supplier,
    drawingRef: variant.drawingRef,
    notes: variant.notes,
  };
}

export function kitToLine(catalogue: CatalogueItem[], kit: RigKit, quantity: number): OrderLine {
  return {
    lineId: `kit:${kit.id}`,
    source: "kit",
    itemId: kit.id,
    itemLabel: kit.name,
    partNumber: `KIT-${kit.id.replace("kit-", "").toUpperCase()}`,
    description: `${kit.name} bundle (${kit.parts.length} part groups)`,
    quantity,
    unitPrice: kitTotal(catalogue, kit),
    leadTimeDays: kitLeadTime(catalogue, kit),
    supplier: "Mixed approved suppliers",
    drawingRef: `${kit.rigReference} / v${kit.version}`,
    notes: kit.notes,
    kitId: kit.id,
  };
}
