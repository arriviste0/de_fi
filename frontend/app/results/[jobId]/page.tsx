"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getResults, getWallet } from "@/lib/api";
import type { JobResults, WalletDetail, WalletScore } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { KpiGrid } from "@/components/kpi-grid";
import { WalletTable } from "@/components/wallet-table";
import { WalletExplanation } from "@/components/wallet-explanation";

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.jobId as string;
  const [results, setResults] = useState<JobResults | null>(null);
  const [selected, setSelected] = useState<WalletScore | null>(null);
  const [detail, setDetail] = useState<WalletDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;

    const poll = async () => {
      try {
        const res = await getResults(jobId);
        if (!alive) return;
        setResults(res);
        if (res.status !== "completed") {
          setTimeout(poll, 2000);
        }
      } catch (err) {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Failed to fetch results");
      }
    };

    poll();
    return () => {
      alive = false;
    };
  }, [jobId]);

  const handleSelect = async (wallet: WalletScore) => {
    setSelected(wallet);
    try {
      const detail = await getWallet(jobId, wallet.wallet_id);
      setDetail(detail);
    } catch {
      setDetail(null);
    }
  };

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
        <p className="text-neo-white/70">Processing graph analytics...</p>
      </main>
    );
  }

  if (results.status !== "completed") {
    return (
      <main className="min-h-screen px-[6vw] py-12 space-y-4">
        <p className="neo-badge bg-neo-yellow text-ink w-fit">Running</p>
        <p className="text-neo-white/70">
          Status: {results.status}. This page will refresh automatically.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-[6vw] py-12 space-y-8">
      <header className="flex flex-wrap gap-4 items-center justify-between">
        <div>
          <p className="neo-badge bg-neo-green text-ink w-fit">Results</p>
          <h1 className="font-display text-4xl text-neo-white">Job {jobId}</h1>
          <p className="text-neo-white/70">Status: {results.status}</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => router.push(`/graph/${jobId}`)}>
            Open Graph View
          </Button>
          <a href={`http://localhost:8000/api/export/${jobId}/scores`}>
            <Button variant="outline">Download Scores</Button>
          </a>
          <a href={`http://localhost:8000/api/export/${jobId}/graph`}>
            <Button variant="ghost">Download Graph</Button>
          </a>
        </div>
      </header>

      <KpiGrid summary={results.summary} />

      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="neo-panel p-5 space-y-4">
          <h2 className="font-display text-2xl text-neo-yellow">
            Wallet Scores
          </h2>
          <WalletTable scores={results.scores} onSelect={handleSelect} />
        </div>
        <WalletExplanation wallet={selected} detail={detail} />
      </section>
    </main>
  );
}
