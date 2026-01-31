"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getResults } from "@/lib/api";
import type { JobResults } from "@/lib/types";
import { GraphView } from "@/components/graph-view";

export default function GraphPage() {
  const params = useParams();
  const jobId = params.jobId as string;
  const [results, setResults] = useState<JobResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGraph = async () => {
      try {
        const res = await getResults(jobId);
        setResults(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load graph");
      }
    };
    fetchGraph();
  }, [jobId]);

  if (error) {
    return (
      <main className="min-h-screen px-[6vw] py-12">
        <p className="text-neo-red border-2 border-black p-3 bg-ink">{error}</p>
      </main>
    );
  }

  if (!results) {
    return (
      <main className="min-h-screen px-[6vw] py-12 space-y-4">
        <p className="neo-badge bg-neo-yellow text-ink w-fit">Loading</p>
        <p className="text-neo-white/70">Rendering graph view...</p>
      </main>
    );
  }

  if (results.status !== "completed") {
    return (
      <main className="min-h-screen px-[6vw] py-12 space-y-4">
        <p className="neo-badge bg-neo-yellow text-ink w-fit">Running</p>
        <p className="text-neo-white/70">
          Status: {results.status}. Graph will appear once analysis completes.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-[6vw] py-12 space-y-6">
      <div>
        <p className="neo-badge bg-neo-green text-ink w-fit">Graph View</p>
        <h1 className="font-display text-4xl text-neo-white">
          Laundering subgraph
        </h1>
        <p className="text-neo-white/70">
          Edges highlight fan-out, fan-in, cycles, peeling, and delay hops.
        </p>
      </div>
      <GraphView graph={results.graph} />
    </main>
  );
}
