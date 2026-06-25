import { currency } from "../utils/pricing";

interface DashboardSummaryProps {
  lineCount: number;
  total: number;
  leadTime: number;
  validationOk: boolean;
}

export function DashboardSummary({ lineCount, total, leadTime, validationOk }: DashboardSummaryProps) {
  return (
    <section className="summaryStrip" aria-label="Order summary">
      <div>
        <span>Selected lines</span>
        <strong>{lineCount}</strong>
      </div>
      <div>
        <span>Total value</span>
        <strong>{currency.format(total)}</strong>
      </div>
      <div>
        <span>Worst time lead</span>
        <strong>{leadTime || "-"} days</strong>
      </div>
      <div>
        <span>Validation</span>
        <strong className={validationOk ? "good" : "warn"}>{validationOk ? "Ready" : "Needs input"}</strong>
      </div>
    </section>
  );
}
