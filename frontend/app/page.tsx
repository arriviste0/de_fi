import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function LandingPage() {
  return (
    <main className="min-h-screen px-[6vw] py-14 space-y-16">
      <nav className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="neo-badge bg-neo-yellow text-ink">UAE</span>
          <span className="font-display text-2xl text-neo-white">
            Smurfing Hunter
          </span>
        </div>
        <div className="flex gap-3">
          <Link href="/upload">
            <Button>Upload Dataset</Button>
          </Link>
          <Link href="/upload">
            <Button variant="ghost">Demo</Button>
          </Link>
        </div>
      </nav>

      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] items-center">
        <div className="space-y-6">
          <p className="neo-badge bg-neo-green text-ink w-fit">Graph Mining + GNN</p>
          <h1 className="font-display text-5xl md:text-7xl text-neo-yellow leading-tight">
            Detect fan-out / fan-in laundering in minutes.
          </h1>
          <p className="text-lg text-neo-white/80">
            Upload a transaction edge list, add known illicit seeds,
            and get an explainable 0-100 suspicion score for every wallet,
            plus an interactive laundering subgraph view.
          </p>
          <div className="flex flex-wrap gap-3">
            {["Fan-out", "Fan-in", "Peeling", "Time Delay", "Cycles", "PPR"].map((tag) => (
              <Badge key={tag} className="bg-panel text-neo-white">
                {tag}
              </Badge>
            ))}
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/upload">
              <Button>Start Analysis</Button>
            </Link>
            <Link href="/upload">
              <Button variant="outline">Generate Sample Data</Button>
            </Link>
          </div>
        </div>
        <div className="neo-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-neo-yellow">Live Risk Pulse</h2>
            <span className="neo-badge bg-neo-red text-neo-white">LIVE</span>
          </div>
          <div className="text-6xl font-display text-neo-yellow">87</div>
          <div className="h-3 border-2 border-black bg-ink">
            <div className="h-full w-[87%] bg-gradient-to-r from-neo-green to-neo-yellow" />
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              ["Seed Proximity", "0.91"],
              ["Topology Role", "0.73"],
              ["Obfuscation", "0.66"],
              ["Cycle Risk", "0.42"]
            ].map(([label, value]) => (
              <div key={label} className="neo-card">
                <p className="text-neo-white/70">{label}</p>
                <p className="text-lg text-neo-green">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          ["Upload + validate CSV", "Automatic schema checks, timestamp parsing, and token normalization."],
          ["Score every wallet", "Hybrid formula merges PPR, topology roles, and obfuscation signals."],
          ["Explainable evidence", "Wallet drill-down with cycle traces, peeling chains, and timing gaps."],
          ["Interactive graph view", "React Flow subgraph with styled edges and node scoring."]
        ].map(([title, body]) => (
          <div key={title} className="neo-card space-y-3">
            <h3 className="font-display text-xl text-neo-yellow">{title}</h3>
            <p className="text-sm text-neo-white/75">{body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
