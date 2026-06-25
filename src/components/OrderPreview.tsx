import type { OrderLine, OrderMeta } from "../types/order";
import { currency, lineTotal, orderTotal, worstLeadTime } from "../utils/pricing";
import type { ValidationResult } from "../utils/validation";
import { QuantityControl } from "./QuantityControl";

interface OrderPreviewProps {
  meta: OrderMeta;
  onMetaChange: (meta: OrderMeta) => void;
  lines: OrderLine[];
  validation: ValidationResult;
  onQuantityChange: (lineId: string, quantity: number) => void;
  onExport: () => void;
}

export function OrderPreview({
  meta,
  onMetaChange,
  lines,
  validation,
  onQuantityChange,
  onExport,
}: OrderPreviewProps) {
  function updateMeta(field: keyof OrderMeta, value: string) {
    onMetaChange({ ...meta, [field]: value });
  }

  return (
    <section className="panel stickyPanel">
      <div className="sectionHeader">
        <div>
          <p className="eyebrow">Live order</p>
          <h2>Order Preview</h2>
        </div>
      </div>
      <div className="metaGrid">
        <label>
          Requester
          <input value={meta.requester} onChange={(event) => updateMeta("requester", event.target.value)} />
        </label>
        <label>
          Team
          <input value={meta.team} onChange={(event) => updateMeta("team", event.target.value)} />
        </label>
        <label>
          Jira ticket
          <input placeholder="RIG-1234" value={meta.jiraTicket} onChange={(event) => updateMeta("jiraTicket", event.target.value)} />
        </label>
        <label>
          Rig reference
          <input value={meta.rigReference} onChange={(event) => updateMeta("rigReference", event.target.value)} />
        </label>
      </div>
      <label className="notesField">
        Notes
        <textarea value={meta.notes} onChange={(event) => updateMeta("notes", event.target.value)} />
      </label>

      <div className="orderLines">
        {lines.length === 0 ? <p className="emptyState">Select rig kits or catalogue variants to build an order.</p> : null}
        {lines.map((line) => (
          <article className="orderLine" key={line.lineId}>
            <div>
              <strong>{line.description}</strong>
              <span>{line.partNumber}</span>
            </div>
            <QuantityControl
              ariaLabel={`Order quantity for ${line.description}`}
              value={line.quantity}
              onChange={(quantity) => onQuantityChange(line.lineId, quantity)}
            />
            <strong>{currency.format(lineTotal(line))}</strong>
          </article>
        ))}
      </div>

      <div className="previewTotals">
        <span>Total</span>
        <strong>{currency.format(orderTotal(lines))}</strong>
        <span>Worst time lead</span>
        <strong>{worstLeadTime(lines) || "-"} days</strong>
      </div>

      <div className={validation.ok ? "validation goodBox" : "validation warnBox"}>
        <strong>{validation.ok ? "Validation ready" : "Validation needed"}</strong>
        {!validation.ok ? (
          <>
            <span>{validation.issues.length} item{validation.issues.length === 1 ? "" : "s"} need attention before export.</span>
            <ul className="validationList">
              {validation.issues.slice(0, 6).map((issue) => (
                <li key={issue.id}>
                  <span>{issue.field}</span>
                  <strong>{issue.label}</strong>
                  <em>{issue.message}</em>
                </li>
              ))}
            </ul>
            {validation.issues.length > 6 ? <span>+ {validation.issues.length - 6} more validation checks.</span> : null}
          </>
        ) : (
          <span>Order is ready for Excel export.</span>
        )}
      </div>

      <button className="primaryAction" type="button" onClick={onExport}>
        Export Excel
      </button>
      <p className="exportHint">
        Excel downloads after validation is ready. Fill requester, Jira ticket, quantities, supplier, price, time lead, and reference.
      </p>
    </section>
  );
}
