import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { JobResults } from "@/lib/types";

export function KpiGrid({ summary }: { summary: JobResults["summary"] }) {
  const items = [
    ["Total Wallets", summary.wallets.toLocaleString()],
    ["Transactions", summary.transactions.toLocaleString()],
    ["Flagged Wallets", summary.flagged_wallets.toLocaleString()],
    ["Top Aggregator", summary.top_aggregator ?? "N/A"],
    ["Top Fan-out", summary.top_fan_out ?? "N/A"]
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
      {items.map(([label, value]) => (
        <Card key={label}>
          <CardHeader>
            <CardTitle>{label}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg text-neo-green">{value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
