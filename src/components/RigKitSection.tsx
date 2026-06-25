import { useMemo, useState } from "react";
import type { CatalogueItem } from "../types/catalogue";
import type { RigKit } from "../types/rigKit";
import { currency, kitLeadTime, kitPartLines, kitTotal } from "../utils/pricing";
import { QuantityControl } from "./QuantityControl";

interface RigKitSectionProps {
  catalogue: CatalogueItem[];
  kits: RigKit[];
  quantities: Record<string, number>;
  onQuantityChange: (lineId: string, quantity: number) => void;
  onKitSave: (kit: RigKit) => void;
  onKitDelete: (kitId: string) => void;
}

function makeBlankKit(catalogue: CatalogueItem[]): RigKit {
  const firstVariant = catalogue[0]?.variants[0]?.id ?? "";
  return {
    id: `kit-${crypto.randomUUID()}`,
    name: "New rig kit",
    rigReference: "",
    version: "1.0",
    owner: "",
    validatedBy: "",
    notes: "",
    parts: firstVariant ? [{ variantId: firstVariant, quantity: 1 }] : [],
  };
}

export function RigKitSection({
  catalogue,
  kits,
  quantities,
  onQuantityChange,
  onKitSave,
  onKitDelete,
}: RigKitSectionProps) {
  const variantOptions = useMemo(
    () =>
      catalogue.flatMap((item) =>
        item.variants.map((variant) => ({
          id: variant.id,
          label: `${variant.partNumber} - ${variant.label}`,
        })),
      ),
    [catalogue],
  );
  const [editingKitId, setEditingKitId] = useState<string | null>(null);
  const [draft, setDraft] = useState<RigKit | null>(null);

  function startEdit(kit: RigKit) {
    setDraft(kit);
    setEditingKitId(kit.id);
  }

  function saveDraft() {
    if (!draft) return;
    onKitSave(draft);
    setEditingKitId(null);
    setDraft(null);
  }

  return (
    <section className="panel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Predefined bundles</p>
          <h2>Rig Kit</h2>
        </div>
        <button type="button" onClick={() => startEdit(makeBlankKit(catalogue))}>
          Add kit
        </button>
      </div>
      <div className="kitGrid">
        {kits.map((kit) => {
          const parts = kitPartLines(catalogue, kit);
          const lineId = `kit:${kit.id}`;
          const quantity = quantities[lineId] ?? 0;

          return (
            <article className="kitCard" key={kit.id}>
              <div className="kitTop">
                <div>
                  <h3>{kit.name}</h3>
                  <p>{kit.rigReference}</p>
                </div>
                <QuantityControl
                  ariaLabel={`Quantity for ${kit.name}`}
                  value={quantity}
                  onChange={(next) => onQuantityChange(lineId, next)}
                />
              </div>
              <dl className="kitFacts">
                <div>
                  <dt>Total</dt>
                  <dd>{currency.format(kitTotal(catalogue, kit))}</dd>
                </div>
                <div>
                  <dt>Time lead</dt>
                  <dd>{kitLeadTime(catalogue, kit)} days</dd>
                </div>
                <div>
                  <dt>Version</dt>
                  <dd>{kit.version}</dd>
                </div>
                <div>
                  <dt>Validated</dt>
                  <dd>{kit.validatedBy}</dd>
                </div>
              </dl>
              <div className="partList">
                {parts.map((part) => (
                  <span key={part.variant.id}>
                    {part.quantity}x {part.variant.partNumber}
                  </span>
                ))}
              </div>
              <div className="rowTools kitTools">
                <button type="button" onClick={() => startEdit(kit)}>
                  Edit kit
                </button>
                <button className="dangerButton" type="button" onClick={() => onKitDelete(kit.id)}>
                  Delete kit
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {draft && editingKitId ? (
        <div className="editorPanel kitEditorPanel">
          <div className="editorHeader">
            <strong>{kits.some((kit) => kit.id === editingKitId) ? "Edit rig kit" : "Add rig kit"}</strong>
            <div className="rowTools">
              <button type="button" onClick={saveDraft}>Save</button>
              <button type="button" onClick={() => { setEditingKitId(null); setDraft(null); }}>Cancel</button>
            </div>
          </div>
          <div className="editGrid">
            <label>
              Kit name
              <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
            </label>
            <label>
              Rig reference
              <input value={draft.rigReference} onChange={(event) => setDraft({ ...draft, rigReference: event.target.value })} />
            </label>
            <label>
              Version
              <input value={draft.version} onChange={(event) => setDraft({ ...draft, version: event.target.value })} />
            </label>
            <label>
              Owner
              <input value={draft.owner} onChange={(event) => setDraft({ ...draft, owner: event.target.value })} />
            </label>
            <label>
              Validated by
              <input value={draft.validatedBy} onChange={(event) => setDraft({ ...draft, validatedBy: event.target.value })} />
            </label>
            <label>
              Notes
              <input value={draft.notes ?? ""} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} />
            </label>
          </div>
          <div className="variantEditorHeader">
            <strong>Included parts</strong>
            <button
              type="button"
              disabled={variantOptions.length === 0}
              onClick={() =>
                setDraft({
                  ...draft,
                  parts: [...draft.parts, { variantId: variantOptions[0]?.id ?? "", quantity: 1 }],
                })
              }
            >
              Add part
            </button>
          </div>
          <div className="kitPartEditorList">
            {draft.parts.map((part, index) => (
              <article className="kitPartEditor" key={`${part.variantId}-${index}`}>
                <label>
                  Part
                  <select
                    value={part.variantId}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        parts: draft.parts.map((entry, partIndex) =>
                          partIndex === index ? { ...entry, variantId: event.target.value } : entry,
                        ),
                      })
                    }
                  >
                    {variantOptions.map((variant) => (
                      <option value={variant.id} key={variant.id}>
                        {variant.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Quantity
                  <input
                    type="number"
                    min="1"
                    value={part.quantity}
                    onChange={(event) =>
                      setDraft({
                        ...draft,
                        parts: draft.parts.map((entry, partIndex) =>
                          partIndex === index ? { ...entry, quantity: Number(event.target.value) } : entry,
                        ),
                      })
                    }
                  />
                </label>
                <button
                  className="dangerButton"
                  type="button"
                  onClick={() => setDraft({ ...draft, parts: draft.parts.filter((_, partIndex) => partIndex !== index) })}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
