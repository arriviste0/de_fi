"use client";

import { useMemo } from "react";
import ReactFlow, { Background, Controls, MiniMap, type Edge, type Node } from "reactflow";
import "reactflow/dist/style.css";
import type { GraphPayload } from "@/lib/types";

export function GraphView({ graph }: { graph: GraphPayload }) {
  const nodes = useMemo<Node[]>(
    () =>
      graph.nodes.map((node) => ({
        id: node.id,
        data: { label: node.label ?? node.id },
        position: { x: Math.random() * 600, y: Math.random() * 400 },
        style: {
          background: scoreToColor(node.score),
          color: "#0b0b0b",
          border: "2px solid #000",
          padding: 6,
          fontSize: 11
        }
      })),
    [graph.nodes]
  );

  const edges = useMemo<Edge[]>(
    () =>
      graph.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        animated: edge.kind === "delay",
        style: {
          stroke: edgeKindColor(edge.kind),
          strokeWidth: Math.max(1.5, edge.weight * 2),
          strokeDasharray: edge.kind === "delay" ? "6 4" : "0"
        }
      })),
    [graph.edges]
  );

  return (
    <div className="h-[520px] border-2 border-black shadow-neo">
      <ReactFlow nodes={nodes} edges={edges} fitView>
        <MiniMap />
        <Controls />
        <Background gap={16} color="#1a1a1a" />
      </ReactFlow>
    </div>
  );
}

function scoreToColor(score: number) {
  if (score > 80) return "#ff445e";
  if (score > 60) return "#ffe600";
  if (score > 40) return "#26ff7a";
  return "#f6f6f0";
}

function edgeKindColor(kind: GraphPayload["edges"][number]["kind"]) {
  switch (kind) {
    case "fan_out":
      return "#ff445e";
    case "fan_in":
      return "#35a7ff";
    case "cycle":
      return "#26ff7a";
    case "peeling":
      return "#ffe600";
    case "delay":
      return "#f6f6f0";
    default:
      return "#ffffff";
  }
}
