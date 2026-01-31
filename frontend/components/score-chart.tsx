"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { WalletScore } from "@/lib/types";

export function ScoreChart({ score }: { score: WalletScore }) {
  const data = [
    { name: "Seed", value: score.seed_proximity },
    { name: "FanOut", value: score.fan_out },
    { name: "FanIn", value: score.fan_in },
    { name: "Peel", value: score.peeling },
    { name: "Delay", value: score.time_delay },
    { name: "Cycle", value: score.cycle }
  ];

  return (
    <div className="h-44 border-2 border-black bg-ink p-2">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke="#1a1a1a" />
          <XAxis dataKey="name" tick={{ fill: "#f6f6f0", fontSize: 10 }} />
          <YAxis domain={[0, 1]} tick={{ fill: "#f6f6f0", fontSize: 10 }} />
          <Tooltip contentStyle={{ background: "#101010", border: "2px solid #000" }} />
          <Bar dataKey="value" fill="#26ff7a" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
