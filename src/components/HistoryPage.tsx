import { useMemo, useState } from "react";
import type { ArchivedOrder, OrderStatus } from "../types/order";
import { currency } from "../utils/pricing";

interface HistoryPageProps {
  history: ArchivedOrder[];
  onReorder: (orderId: string) => void;
  onExportCopy: (order: ArchivedOrder) => void;
  onStatusChange: (orderId: string, status: OrderStatus) => void;
}

const statusOptions: OrderStatus[] = ["Draft", "Sent to supplier", "Waiting supplier", "Completed", "Archived"];

function orderState(status: OrderStatus) {
  if (status === "Completed") return { className: "done", label: "Order validated done" };
  if (status === "Sent to supplier" || status === "Waiting supplier") return { className: "active", label: "Real order in progress" };
  if (status === "Archived") return { className: "archived", label: "Archived record" };
  return { className: "draft", label: "Excel exported only" };
}

export function HistoryPage({ history, onReorder, onExportCopy, onStatusChange }: HistoryPageProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [openOrder, setOpenOrder] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return history.filter((order) => {
      const searchable = [
        order.orderId,
        order.meta.jiraTicket,
        order.meta.rigReference,
        order.meta.requester,
        order.meta.team,
        order.status,
        ...order.lines.map((line) => `${line.partNumber} ${line.description}`),
      ]
        .join(" ")
        .toLowerCase();
      const statusMatch = status === "All" || order.status === status;
      return statusMatch && (!term || searchable.includes(term));
    });
  }, [history, query, status]);

  return (
    <main className="historyPage">
      <section className="panel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Archive</p>
            <h2>History</h2>
          </div>
          <div className="historyFilters">
            <input
              className="searchInput"
              placeholder="Search order, Jira, rig, requester, part"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option>All</option>
              {statusOptions.map((entry) => (
                <option key={entry}>{entry}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="historyList">
          {filtered.length === 0 ? (
            <div className="historyEmpty">
              <strong>No matching history orders</strong>
              <span>Try another order ID, Jira ticket, rig, requester, part number, or status.</span>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatus("All");
                }}
              >
                Clear filters
              </button>
            </div>
          ) : null}
          {filtered.map((order) => (
            <article className="historyCard" key={order.id}>
              <div className="historySummary">
                <div>
                  <strong>{order.orderId}</strong>
                  <span>
                    <span className="jiraChip">{order.meta.jiraTicket || "No Jira"}</span>
                    {" "}{order.meta.requester} / {order.meta.team}
                  </span>
                  <span className={`orderState ${orderState(order.status).className}`}>{orderState(order.status).label}</span>
                </div>
                <span>{order.meta.rigReference || "No rig"}</span>
                <strong>{currency.format(order.totalPrice)}</strong>
                <label className="statusControl">
                  <span className="srOnly">Status for {order.orderId}</span>
                  <select
                    value={order.status}
                    onChange={(event) => onStatusChange(order.orderId, event.target.value as OrderStatus)}
                  >
                    {statusOptions.map((entry) => (
                      <option key={entry}>{entry}</option>
                    ))}
                  </select>
                </label>
                <span>{new Date(order.exportDate).toLocaleDateString()}</span>
                <div className="historyActions">
                  <button type="button" onClick={() => setOpenOrder(openOrder === order.id ? null : order.id)}>
                    Open
                  </button>
                  <button type="button" onClick={() => onReorder(order.orderId)}>
                    Reorder
                  </button>
                  <button type="button" onClick={() => onExportCopy(order)}>
                    Export copy
                  </button>
                  {order.status === "Draft" ? (
                    <button type="button" onClick={() => onStatusChange(order.orderId, "Sent to supplier")}>
                      Mark sent
                    </button>
                  ) : null}
                  {order.status !== "Completed" && order.status !== "Archived" ? (
                    <button type="button" onClick={() => onStatusChange(order.orderId, "Completed")}>
                      Validate done
                    </button>
                  ) : null}
                </div>
              </div>
              {openOrder === order.id ? (
                <div className="historyDetails">
                  {order.lines.map((line) => (
                    <span key={line.lineId}>
                      {line.quantity}x {line.partNumber} · {line.description}
                    </span>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
