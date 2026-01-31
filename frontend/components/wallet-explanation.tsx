import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WalletDetail, WalletScore } from "@/lib/types";
import { ScoreBreakdown } from "./score-breakdown";
import { ScoreChart } from "./score-chart";

export function WalletExplanation({
  wallet,
  detail
}: {
  wallet: WalletScore | null;
  detail: WalletDetail | null;
}) {
  if (!wallet) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Wallet Explanation</CardTitle>
        </CardHeader>
        <CardContent>Select a wallet to view evidence.</CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet Explanation</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-xs uppercase text-neo-white/70">Wallet ID</p>
          <p className="font-mono text-xs break-all">{wallet.wallet_id}</p>
        </div>
        <div className="space-y-2">
          <p className="text-xs uppercase text-neo-white/70">Why flagged</p>
          <ul className="list-disc pl-4 text-xs text-neo-white/80 space-y-1">
            {wallet.notes.length === 0 ? (
              <li>No explicit notes. Score driven by composite signal.</li>
            ) : (
              wallet.notes.map((note, idx) => <li key={idx}>{note}</li>)
            )}
          </ul>
        </div>
        <ScoreBreakdown score={wallet} />
        <ScoreChart score={wallet} />
        {detail && (
          <div className="grid gap-4 md:grid-cols-2 text-xs">
            <div className="neo-card">
              <p className="uppercase text-neo-white/70">Incoming</p>
              <p>Total: {detail.in_stats.total_amount.toFixed(2)}</p>
              <p>Tx count: {detail.in_stats.tx_count}</p>
              <p>Unique senders: {detail.in_stats.unique_senders}</p>
            </div>
            <div className="neo-card">
              <p className="uppercase text-neo-white/70">Outgoing</p>
              <p>Total: {detail.out_stats.total_amount.toFixed(2)}</p>
              <p>Tx count: {detail.out_stats.tx_count}</p>
              <p>Unique receivers: {detail.out_stats.unique_receivers}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
