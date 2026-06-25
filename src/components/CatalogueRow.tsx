import { useState } from "react";
import type { CatalogueItem, CatalogueVariant, ItemFamily } from "../types/catalogue";
import { currency, formatLength } from "../utils/pricing";
import { QuantityControl } from "./QuantityControl";

interface CatalogueRowProps {
  item: CatalogueItem;
  expanded: boolean;
  quantities: Record<string, number>;
  onQuantityChange: (lineId: string, quantity: number) => void;
  onExpandedChange: (expanded: boolean) => void;
  onItemSave: (item: CatalogueItem) => void;
  onItemDelete: (itemId: string) => void;
}

const families: ItemFamily[] = [
  "HFM cable",
  "HFM connector",
  "H-MTD cable",
  "H-MTD connector",
  "Fakra adapter",
  "Ethernet assembly",
];
const maxPhotoBytes = 750_000;

function numberOrNull(value: string) {
  return value === "" ? null : Number(value);
}

function makeVariant(item: CatalogueItem): CatalogueVariant {
  return {
    id: `var-${crypto.randomUUID()}`,
    label: "New cable length",
    partNumber: item.partNumber,
    description: item.description,
    supplier: item.supplier,
    unitPrice: item.unitPrice,
    leadTimeDays: item.leadTimeDays,
    drawingRef: item.drawingRef,
  };
}

export function CatalogueRow({
  item,
  expanded,
  quantities,
  onQuantityChange,
  onExpandedChange,
  onItemSave,
  onItemDelete,
}: CatalogueRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<CatalogueItem>(item);
  const [editMessage, setEditMessage] = useState("");

  function saveDraft() {
    onItemSave(draft);
    setEditing(false);
    onExpandedChange(true);
  }

  function updateVariant(variantId: string, patch: Partial<CatalogueVariant>) {
    setDraft((current) => ({
      ...current,
      variants: current.variants.map((variant) =>
        variant.id === variantId ? { ...variant, ...patch } : variant,
      ),
    }));
  }

  async function loadPhoto(file: File | undefined) {
    if (!file) return;
    if (file.size > maxPhotoBytes) {
      setEditMessage("Photo is too large. Use an image below 750 KB before saving to local data.");
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
    setDraft((current) => ({ ...current, imageDataUrl: dataUrl, imageLabel: "Part photo" }));
    setEditMessage("Photo loaded into this catalogue item.");
  }

  return (
    <div className={`catalogueRow ${expanded ? "expanded" : ""}`}>
      <button className="rowSummary" type="button" onClick={() => onExpandedChange(!expanded)}>
        <span>{item.family}</span>
        <strong>{item.partNumber}</strong>
        <span>{item.description}</span>
        <span>{currency.format(item.unitPrice ?? 0)}</span>
      </button>
      {expanded ? (
        <div className="rowDetails">
          <div
            className="photoPlaceholder"
            style={item.imageDataUrl ? { backgroundImage: `url(${item.imageDataUrl})` } : undefined}
          >
            {!item.imageDataUrl ? <span>{item.imageLabel}</span> : null}
          </div>
          <div className="variantList">
            <div className="rowTools">
              <button type="button" onClick={() => { setDraft(item); setEditing(true); }}>
                Edit item
              </button>
              <button className="dangerButton" type="button" onClick={() => onItemDelete(item.id)}>
                Delete item
              </button>
            </div>
            {item.variants.map((variant) => {
              const lineId = `cat:${variant.id}`;
              const quantity = quantities[lineId] ?? 0;

              return (
                <article className="variantRow" key={variant.id}>
                  <div>
                    <strong>{variant.label}</strong>
                    {variant.lengthMm ? <span>{formatLength(variant.lengthMm)}</span> : null}
                    <span>{variant.partNumber}</span>
                    <p>{variant.description}</p>
                  </div>
                  <dl>
                    <div>
                      <dt>Reference</dt>
                      <dd>{variant.drawingRef}</dd>
                    </div>
                    <div>
                      <dt>Price</dt>
                      <dd>{currency.format(variant.unitPrice ?? 0)}</dd>
                    </div>
                    <div>
                      <dt>Time lead</dt>
                      <dd>{variant.leadTimeDays ?? "-"} days</dd>
                    </div>
                  </dl>
                  <QuantityControl
                    ariaLabel={`Quantity for ${variant.partNumber}`}
                    value={quantity}
                    onChange={(next) => onQuantityChange(lineId, next)}
                  />
                </article>
              );
            })}
          </div>
        </div>
      ) : null}
      {editing ? (
        <div className="editorPanel">
          <div className="editorHeader">
            <strong>Edit catalogue item</strong>
            <div className="rowTools">
              <button type="button" onClick={saveDraft}>Save</button>
              <button type="button" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </div>
          {editMessage ? <p className="editMessage">{editMessage}</p> : null}
          <div className="editGrid">
            <label>
              Family
              <select
                value={draft.family}
                onChange={(event) => setDraft({ ...draft, family: event.target.value as ItemFamily })}
              >
                {families.map((family) => <option key={family}>{family}</option>)}
              </select>
            </label>
            <label>
              Base part number
              <input value={draft.partNumber} onChange={(event) => setDraft({ ...draft, partNumber: event.target.value })} />
            </label>
            <label>
              Description
              <input value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
            </label>
            <label>
              Supplier
              <input value={draft.supplier} onChange={(event) => setDraft({ ...draft, supplier: event.target.value })} />
            </label>
            <label>
              Base price
              <input type="number" value={draft.unitPrice ?? ""} onChange={(event) => setDraft({ ...draft, unitPrice: numberOrNull(event.target.value) })} />
            </label>
            <label>
              Base time lead days
              <input type="number" value={draft.leadTimeDays ?? ""} onChange={(event) => setDraft({ ...draft, leadTimeDays: numberOrNull(event.target.value) })} />
            </label>
            <label>
              Drawing/reference
              <input value={draft.drawingRef} onChange={(event) => setDraft({ ...draft, drawingRef: event.target.value })} />
            </label>
            <label>
              Photo placeholder text
              <input value={draft.imageLabel} onChange={(event) => setDraft({ ...draft, imageLabel: event.target.value })} />
            </label>
            <label className="fileButton editorFile">
              Add photo
              <input type="file" accept="image/*" onChange={(event) => void loadPhoto(event.target.files?.[0])} />
            </label>
          </div>
          <div className="variantEditorHeader">
            <strong>Variants and lengths</strong>
            <button type="button" onClick={() => setDraft({ ...draft, variants: [...draft.variants, makeVariant(draft)] })}>
              Add length / variant
            </button>
          </div>
          <div className="variantEditorList">
            {draft.variants.map((variant) => (
              <article className="variantEditor" key={variant.id}>
                <label>
                  Label
                  <input value={variant.label} onChange={(event) => updateVariant(variant.id, { label: event.target.value })} />
                </label>
                <label>
                  Part number
                  <input value={variant.partNumber} onChange={(event) => updateVariant(variant.id, { partNumber: event.target.value })} />
                </label>
                <label>
                  Description
                  <input value={variant.description} onChange={(event) => updateVariant(variant.id, { description: event.target.value })} />
                </label>
                <label>
                  Cable length (m)
                  <input
                    type="number"
                    step="0.01"
                    value={variant.lengthMm === undefined ? "" : variant.lengthMm / 1000}
                    onChange={(event) =>
                      updateVariant(variant.id, {
                        lengthMm: event.target.value === "" ? undefined : Math.round(Number(event.target.value) * 1000),
                      })
                    }
                  />
                </label>
                <label>
                  Supplier
                  <input value={variant.supplier} onChange={(event) => updateVariant(variant.id, { supplier: event.target.value })} />
                </label>
                <label>
                  Price
                  <input type="number" value={variant.unitPrice ?? ""} onChange={(event) => updateVariant(variant.id, { unitPrice: numberOrNull(event.target.value) })} />
                </label>
                <label>
                  Time lead days
                  <input type="number" value={variant.leadTimeDays ?? ""} onChange={(event) => updateVariant(variant.id, { leadTimeDays: numberOrNull(event.target.value) })} />
                </label>
                <label>
                  Reference
                  <input value={variant.drawingRef} onChange={(event) => updateVariant(variant.id, { drawingRef: event.target.value })} />
                </label>
                <button
                  className="dangerButton"
                  type="button"
                  onClick={() => setDraft({ ...draft, variants: draft.variants.filter((entry) => entry.id !== variant.id) })}
                  disabled={draft.variants.length === 1}
                >
                  Delete variant
                </button>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
