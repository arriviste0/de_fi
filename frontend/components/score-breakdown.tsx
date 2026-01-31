import { Progress } from "@/components/ui/progress";
import type { WalletScore } from "@/lib/types";

export function ScoreBreakdown({ score }: { score: WalletScore }) {
  const items = [
    ["Seed Proximity", score.seed_proximity],
    ["Fan-out", score.fan_out],
    ["Fan-in", score.fan_in],
    ["Peeling", score.peeling],
    ["Time Delay", score.time_delay],
    ["Cycle", score.cycle]
  ];

  return (
    <div className="space-y-3">
      {items.map(([label, value]) => (
        <div key={label as string} className="space-y-1">
          <div className="flex items-center justify-between text-xs uppercase">
            <span>{label}</span>
            <span className="text-neo-green">{(value as number).toFixed(2)}</span>
          </div>
          <Progress value={(value as number) * 100} />
        </div>
      ))}
    </div>
  );
}
