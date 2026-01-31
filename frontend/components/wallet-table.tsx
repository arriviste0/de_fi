import { useMemo, useState } from "react";
import type { WalletScore } from "@/lib/types";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";

export function WalletTable({
  scores,
  onSelect
}: {
  scores: WalletScore[];
  onSelect: (wallet: WalletScore) => void;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const lower = query.toLowerCase();
    return scores
      .filter((item) => item.wallet_id.toLowerCase().includes(lower))
      .sort((a, b) => b.suspicion_score - a.suspicion_score);
  }, [scores, query]);

  return (
    <div className="space-y-3">
      <Input
        placeholder="Search wallet ID"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Wallet</TableHead>
            <TableHead>Suspicion</TableHead>
            <TableHead>Fan-out</TableHead>
            <TableHead>Fan-in</TableHead>
            <TableHead>Peeling</TableHead>
            <TableHead>Time Delay</TableHead>
            <TableHead>Cycle</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered.map((row) => (
            <TableRow
              key={row.wallet_id}
              className="cursor-pointer hover:bg-white/5"
              onClick={() => onSelect(row)}
            >
              <TableCell className="font-mono text-xs">
                {row.wallet_id}
              </TableCell>
              <TableCell className="text-neo-yellow">
                {row.suspicion_score.toFixed(1)}
              </TableCell>
              <TableCell>{row.fan_out.toFixed(2)}</TableCell>
              <TableCell>{row.fan_in.toFixed(2)}</TableCell>
              <TableCell>{row.peeling.toFixed(2)}</TableCell>
              <TableCell>{row.time_delay.toFixed(2)}</TableCell>
              <TableCell>{row.cycle.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
