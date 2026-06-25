import { useMemo, useState } from "react";
import type { CatalogueItem, ItemFamily } from "../types/catalogue";
import { CatalogueRow } from "./CatalogueRow";

interface CatalogueBrowserProps {
  catalogue: CatalogueItem[];
  quantities: Record<string, number>;
  onQuantityChange: (lineId: string, quantity: number) => void;
  onItemSave: (item: CatalogueItem) => void;
  onItemDelete: (itemId: string) => void;
}

const defaultFamily: ItemFamily = "HFM cable";

function makeBlankItem(): CatalogueItem {
  const id = crypto.randomUUID();
  return {
    id: `cat-${id}`,
    family: defaultFamily,
    partNumber: "NEW-PART",
    description: "New catalogue item",
    supplier: "",
    unitPrice: 0,
    leadTimeDays: 0,
    drawingRef: "",
    imageLabel: "Part photo",
    variants: [
      {
        id: `var-${id}`,
        label: "Standard",
        partNumber: "NEW-PART",
        description: "New catalogue item variant",
        supplier: "",
        unitPrice: 0,
        leadTimeDays: 0,
        drawingRef: "",
      },
    ],
  };
}

export function CatalogueBrowser({
  catalogue,
  quantities,
  onQuantityChange,
  onItemSave,
  onItemDelete,
}: CatalogueBrowserProps) {
  const [query, setQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return catalogue;
    return catalogue.filter((item) =>
      [item.family, item.partNumber, item.description, item.supplier, item.drawingRef]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [catalogue, query]);

  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Expandable catalogue</p>
          <h2>Catalogue</h2>
        </div>
        <div className="sectionActions">
          <input
            className="searchInput"
            placeholder="Search parts, supplier, reference"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button type="button" onClick={() => setExpandedIds(new Set())} disabled={expandedIds.size === 0}>
            Collapse all
          </button>
          <button type="button" onClick={() => onItemSave(makeBlankItem())}>
            Add item
          </button>
        </div>
      </div>
      <div className="catalogueTable">
        <div className="tableHead">
          <span>Type</span>
          <span>Part number</span>
          <span>Description</span>
          <span>From</span>
        </div>
        {filtered.map((item) => (
          <CatalogueRow
            expanded={expandedIds.has(item.id)}
            item={item}
            key={item.id}
            quantities={quantities}
            onQuantityChange={onQuantityChange}
            onExpandedChange={(expanded) =>
              setExpandedIds((current) => {
                const next = new Set(current);
                if (expanded) next.add(item.id);
                else next.delete(item.id);
                return next;
              })
            }
            onItemSave={onItemSave}
            onItemDelete={onItemDelete}
          />
        ))}
      </div>
    </section>
  );
}
