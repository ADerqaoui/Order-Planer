import { useMemo, useState } from "react";
import type { CatalogueItem } from "../types/catalogue";
import type { RigKit } from "../types/rigKit";
import { buildHarnessPalette, optionLabel, partPrice, partTimeLead } from "../utils/harness";
import { findVariant } from "../utils/pricing";
import { HarnessGraph } from "./HarnessGraph";
import { CableDetails, ConnectionTable, ConnectorDetails } from "./HarnessTables";
import type { GraphConnection, GraphNode, PendingConnection, SelectedDetail } from "./harnessTypes";

interface HarnessBuilderProps {
  catalogue: CatalogueItem[];
  onSaveKit: (kit: RigKit) => void;
}

export function HarnessBuilder({ catalogue, onSaveKit }: HarnessBuilderProps) {
  const palette = useMemo(() => buildHarnessPalette(catalogue), [catalogue]);

  const [name, setName] = useState("New harness kit");
  const [rigReference, setRigReference] = useState("");
  const [message, setMessage] = useState("");
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [connections, setConnections] = useState<GraphConnection[]>([]);
  const [pending, setPending] = useState<PendingConnection>({});
  const [selectedDetail, setSelectedDetail] = useState<SelectedDetail | null>(null);
  const [paletteSelection, setPaletteSelection] = useState("");

  const total = connections.reduce((sum, connection) => {
    const connector = nodes.find((node) => node.id === connection.connectorNodeId);
    const cable = nodes.find((node) => node.id === connection.cableNodeId);
    return (
      sum +
      ((connector ? partPrice(catalogue, connector.variantId) : 0) +
        (cable ? partPrice(catalogue, cable.variantId) : 0)) *
        connection.quantity
    );
  }, 0);

  const timeLead = nodes.reduce((max, node) => Math.max(max, partTimeLead(catalogue, node.variantId)), 0);

  function addNode(variantId: string, x: number, y: number) {
    const item = palette.find((entry) => entry.id === variantId);
    if (!item) return;
    const node: GraphNode = {
      id: crypto.randomUUID(),
      variantId,
      kind: item.kind,
      x: Math.max(12, x - 70),
      y: Math.max(12, y - 36),
      quantity: 1,
    };
    setNodes((current) => [...current, node]);
    setSelectedDetail({ nodeId: node.id });
  }

  function placeSelectedPaletteItem() {
    const variantId = paletteSelection || palette[0]?.id;
    if (!variantId) {
      setMessage("No catalogue parts are available to place.");
      return;
    }
    const offset = nodes.length * 28;
    addNode(variantId, 170 + offset, 120 + offset);
    setMessage("Part placed on the graph. Click connector and cable nodes to connect them.");
  }

  function moveNode(nodeId: string, x: number, y: number) {
    setNodes((current) =>
      current.map((node) => (node.id === nodeId ? { ...node, x: Math.max(12, x - 70), y: Math.max(12, y - 36) } : node)),
    );
  }

  function handleNodeClick(node: GraphNode) {
    setSelectedDetail({ nodeId: node.id });
    if (!pending.nodeId) {
      setPending({ nodeId: node.id });
      setMessage(`${node.kind === "connector" ? "Connector" : "Cable"} selected. Click a ${node.kind === "connector" ? "cable" : "connector"} node to connect.`);
      return;
    }

    const firstNode = nodes.find((entry) => entry.id === pending.nodeId);
    if (!firstNode) {
      setPending({});
      return;
    }

    if (firstNode.id === node.id) {
      setPending({});
      setMessage("Selection cleared.");
      return;
    }

    if (firstNode.kind === node.kind) {
      setPending({ nodeId: node.id });
      setMessage("Connectors can only connect to cable nodes, and cables can only connect to connector nodes.");
      return;
    }

    const connectorNodeId = firstNode.kind === "connector" ? firstNode.id : node.id;
    const cableNodeId = firstNode.kind === "cable" ? firstNode.id : node.id;
    const exists = connections.some(
      (connection) => connection.connectorNodeId === connectorNodeId && connection.cableNodeId === cableNodeId,
    );
    if (exists) {
      setPending({});
      setMessage("That connector is already connected to that cable.");
      return;
    }

    setConnections((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        connectorNodeId,
        cableNodeId,
        quantity: 1,
      },
    ]);
    setPending({});
    setMessage("Connection added. A cable can connect to more connectors; click the cable and another connector.");
  }

  function deleteNode(nodeId: string) {
    setNodes((current) => current.filter((node) => node.id !== nodeId));
    setConnections((current) =>
      current.filter(
        (connection) =>
          connection.connectorNodeId !== nodeId && connection.cableNodeId !== nodeId,
      ),
    );
    setSelectedDetail((current) => (current?.nodeId === nodeId ? null : current));
    setPending({});
  }

  function saveHarness() {
    if (connections.length === 0) {
      setMessage("Create at least one connector-cable connection before saving.");
      return;
    }

    const quantities = new Map<string, number>();
    nodes.forEach((node) => {
      const isUsed = connections.some(
        (connection) => connection.connectorNodeId === node.id || connection.cableNodeId === node.id,
      );
      if (isUsed) quantities.set(node.variantId, (quantities.get(node.variantId) ?? 0) + node.quantity);
    });

    const kit: RigKit = {
      id: `kit-harness-${crypto.randomUUID()}`,
      name,
      rigReference,
      version: "1.0",
      owner: "Harness Builder",
      validatedBy: "User draft",
      notes: connections
        .map((connection, index) => {
          const connector = nodes.find((node) => node.id === connection.connectorNodeId);
          const cable = nodes.find((node) => node.id === connection.cableNodeId);
          return `Connection ${index + 1}: ${connector ? optionLabel(catalogue, connector.variantId) : "?"} connected to ${
            cable ? optionLabel(catalogue, cable.variantId) : "?"
          }.`;
        })
        .join(" "),
      parts: Array.from(quantities.entries()).map(([variantId, quantity]) => ({ variantId, quantity })),
    };
    onSaveKit(kit);
    setMessage(`${name} saved as a rig kit. You can order it from the Planner tab.`);
  }

  const selectedNode = selectedDetail ? nodes.find((node) => node.id === selectedDetail.nodeId) : null;
  const selectedVariant = selectedNode ? findVariant(catalogue, selectedNode.variantId)?.variant : null;

  return (
    <main className="harnessPage">
      <section className="panel harnessPanel">
        <div className="sectionHeader">
          <div>
            <p className="eyebrow">Drag catalogue parts into the graph</p>
            <h2>Harness Builder</h2>
          </div>
          <div className="rowTools">
            <button type="button" onClick={() => { setPending({}); setMessage("Connection selection cleared."); }}>
              Clear connection selection
            </button>
            <button type="button" onClick={saveHarness}>Save as kit</button>
          </div>
        </div>

        {message ? <div className="notice">{message}</div> : null}

        <div className="hubModeBanner">
          Cable hub mode: connect connector nodes directly to cable nodes. One cable node can have many connector links.
        </div>

        <div className="harnessMeta">
          <label>
            Harness / kit name
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label>
            Rig reference
            <input value={rigReference} onChange={(event) => setRigReference(event.target.value)} />
          </label>
          <label>
            Connections
            <input value={connections.length} readOnly />
          </label>
        </div>

        <HarnessGraph
          catalogue={catalogue}
          connections={connections}
          nodes={nodes}
          palette={palette}
          paletteSelection={paletteSelection}
          pendingNodeId={pending.nodeId}
          selectedNodeId={selectedNode?.id}
          timeLead={timeLead}
          total={total}
          onAddNode={addNode}
          onMoveNode={moveNode}
          onNodeClick={handleNodeClick}
          onPaletteSelectionChange={setPaletteSelection}
          onPlaceSelected={placeSelectedPaletteItem}
        />

        <section className="detailPanel">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Excel-like tables</p>
              <h2>{selectedVariant ? optionLabel(catalogue, selectedVariant.id) : "Selected part data"}</h2>
            </div>
            {selectedNode ? (
              <button className="dangerButton" type="button" onClick={() => deleteNode(selectedNode.id)}>
                Delete selected node
              </button>
            ) : null}
          </div>
          {!selectedVariant || !selectedNode ? (
            <p className="emptyState">Click any node on the graph to see connector pinout or cable data.</p>
          ) : (
            <>
              <div className="nodeQuantityBar">
                <label>
                  Part quantity in harness
                  <input
                    min="1"
                    type="number"
                    value={selectedNode.quantity}
                    onChange={(event) =>
                      setNodes((current) =>
                        current.map((node) =>
                          node.id === selectedNode.id ? { ...node, quantity: Number(event.target.value) } : node,
                        ),
                      )
                    }
                  />
                </label>
              </div>
              {selectedNode.kind === "connector" ? (
                <ConnectorDetails variant={selectedVariant} />
              ) : (
                <CableDetails variant={selectedVariant} />
              )}
            </>
          )}
        </section>

        <section className="detailPanel">
          <div className="sectionHeader">
            <div>
              <p className="eyebrow">Harness connections</p>
              <h2>Connection Table</h2>
            </div>
          </div>
          <ConnectionTable
            catalogue={catalogue}
            connections={connections}
            nodes={nodes}
            onQuantityChange={(connectionId, quantity) =>
              setConnections((current) =>
                current.map((connection) => (connection.id === connectionId ? { ...connection, quantity } : connection)),
              )
            }
            onRemove={(connectionId) =>
              setConnections((current) => current.filter((connection) => connection.id !== connectionId))
            }
          />
        </section>
      </section>
    </main>
  );
}
