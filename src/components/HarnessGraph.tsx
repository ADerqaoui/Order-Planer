import type { CatalogueItem } from "../types/catalogue";
import { currency } from "../utils/pricing";
import { nodeCenter, optionLabel } from "../utils/harness";
import type { GraphConnection, GraphNode } from "./harnessTypes";

interface PaletteItem {
  id: string;
  kind: GraphNode["kind"];
  family: CatalogueItem["family"];
  label: string;
}

interface HarnessGraphProps {
  catalogue: CatalogueItem[];
  connections: GraphConnection[];
  nodes: GraphNode[];
  palette: PaletteItem[];
  paletteSelection: string;
  pendingNodeId?: string;
  selectedNodeId?: string;
  total: number;
  timeLead: number;
  onAddNode: (variantId: string, x: number, y: number) => void;
  onNodeClick: (node: GraphNode) => void;
  onPaletteSelectionChange: (variantId: string) => void;
  onPlaceSelected: () => void;
  onMoveNode: (nodeId: string, x: number, y: number) => void;
}

export function HarnessGraph({
  catalogue,
  connections,
  nodes,
  palette,
  paletteSelection,
  pendingNodeId,
  selectedNodeId,
  total,
  timeLead,
  onAddNode,
  onNodeClick,
  onPaletteSelectionChange,
  onPlaceSelected,
  onMoveNode,
}: HarnessGraphProps) {
  return (
    <>
      <div className="graphBuilder">
        <aside className="cataloguePalette">
          <div>
            <p className="eyebrow">Catalogue palette</p>
            <h3>Place parts</h3>
          </div>
          <div className="palettePicker">
            <label>
              Add without dragging
              <select value={paletteSelection} onChange={(event) => onPaletteSelectionChange(event.target.value)}>
                <option value="">Select catalogue part</option>
                {palette.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={onPlaceSelected}>
              Place selected part
            </button>
          </div>
          <div className="paletteList">
            {palette.map((item) => (
              <div
                className={`paletteItem ${item.kind}`}
                draggable
                key={item.id}
                onDragStart={(event) => event.dataTransfer.setData("text/plain", item.id)}
              >
                <strong>{item.label}</strong>
                <span>{item.family}</span>
              </div>
            ))}
          </div>
        </aside>

        <div
          className="graphCanvas"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const rect = event.currentTarget.getBoundingClientRect();
            onAddNode(event.dataTransfer.getData("text/plain"), event.clientX - rect.left, event.clientY - rect.top);
          }}
        >
          <svg className="connectionLayer" aria-hidden="true">
            {connections.map((connection) => {
              const connector = nodes.find((node) => node.id === connection.connectorNodeId);
              const cable = nodes.find((node) => node.id === connection.cableNodeId);
              if (!connector || !cable) return null;
              const a = nodeCenter(connector);
              const b = nodeCenter(cable);
              return <line key={connection.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
            })}
          </svg>
          {nodes.length === 0 ? (
            <div className="canvasHint">Drag connectors and cables here. Click a connector and a cable to connect them.</div>
          ) : null}
          {nodes.map((node) => (
            <button
              className={`graphNode ${node.kind} ${selectedNodeId === node.id ? "selected" : ""} ${
                pendingNodeId === node.id ? "pending" : ""
              }`}
              draggable
              key={node.id}
              style={{ left: node.x, top: node.y }}
              type="button"
              onClick={() => onNodeClick(node)}
              onDragStart={(event) => event.dataTransfer.setData("application/node-id", node.id)}
              onDragEnd={(event) => {
                const rect = event.currentTarget.parentElement?.getBoundingClientRect();
                if (rect) onMoveNode(node.id, event.clientX - rect.left, event.clientY - rect.top);
              }}
            >
              <span>{node.kind}</span>
              <strong>{optionLabel(catalogue, node.variantId)}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className="harnessSummary">
        <div>
          <span>Graph nodes</span>
          <strong>{nodes.length}</strong>
        </div>
        <div>
          <span>Connections</span>
          <strong>{connections.length}</strong>
        </div>
        <div>
          <span>Estimated kit value</span>
          <strong>{currency.format(total)}</strong>
        </div>
        <div>
          <span>Time lead</span>
          <strong>{timeLead || "-"} days</strong>
        </div>
      </div>
    </>
  );
}
