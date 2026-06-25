import type { CatalogueItem, CatalogueVariant } from "../types/catalogue";
import { fallbackCableSpec, fallbackPinout, optionLabel } from "../utils/harness";
import type { GraphConnection, GraphNode } from "./harnessTypes";

interface ConnectionTableProps {
  catalogue: CatalogueItem[];
  connections: GraphConnection[];
  nodes: GraphNode[];
  onQuantityChange: (connectionId: string, quantity: number) => void;
  onRemove: (connectionId: string) => void;
}

export function ConnectionTable({
  catalogue,
  connections,
  nodes,
  onQuantityChange,
  onRemove,
}: ConnectionTableProps) {
  if (connections.length === 0) {
    return <p className="emptyState">No connections yet. Click a connector and a cable to connect them.</p>;
  }
  return (
    <div className="detailsTableWrap">
      <table className="detailsTable">
        <thead>
          <tr>
            <th>Connection</th>
            <th>Connector</th>
            <th>Cable</th>
            <th>Quantity</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {connections.map((connection, index) => {
            const connector = nodes.find((node) => node.id === connection.connectorNodeId);
            const cable = nodes.find((node) => node.id === connection.cableNodeId);
            return (
              <tr key={connection.id}>
                <td>{index + 1}</td>
                <td>{connector ? optionLabel(catalogue, connector.variantId) : "-"}</td>
                <td>{cable ? optionLabel(catalogue, cable.variantId) : "-"}</td>
                <td>
                  <input
                    min="1"
                    type="number"
                    value={connection.quantity}
                    onChange={(event) => onQuantityChange(connection.id, Number(event.target.value))}
                  />
                </td>
                <td>
                  <button className="dangerButton tableButton" type="button" onClick={() => onRemove(connection.id)}>
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function ConnectorDetails({ variant }: { variant: CatalogueVariant }) {
  const rows = variant.pinout?.length ? variant.pinout : fallbackPinout(variant);
  return (
    <div className="detailsTableWrap">
      <table className="detailsTable">
        <thead>
          <tr>
            <th>Connector name</th>
            <th>Pin number</th>
            <th>Pin name</th>
            <th>Pin terminal type</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${variant.id}-${row.pinNumber}`}>
              <td>{variant.partNumber}</td>
              <td>{row.pinNumber}</td>
              <td>{row.pinName}</td>
              <td>{row.terminalType}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CableDetails({ variant }: { variant: CatalogueVariant }) {
  const rows = variant.cableSpec?.length ? variant.cableSpec : fallbackCableSpec(variant);
  return (
    <div className="detailsTableWrap">
      <table className="detailsTable">
        <thead>
          <tr>
            <th>Cable</th>
            <th>Conductor</th>
            <th>Color code</th>
            <th>Cable type</th>
            <th>Signal / use</th>
            <th>Gauge</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${variant.id}-${row.conductor}`}>
              <td>{variant.partNumber}</td>
              <td>{row.conductor}</td>
              <td>{row.colorCode}</td>
              <td>{row.cableType}</td>
              <td>{row.signalName}</td>
              <td>{row.gauge ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
