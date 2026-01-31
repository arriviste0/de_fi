"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadDataset, analyzeJob } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [seeds, setSeeds] = useState("");
  const [window, setWindow] = useState("6h");
  const [status, setStatus] = useState<"idle" | "uploading" | "running" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleRun = async () => {
    if (!file) {
      setError("Please attach a CSV file.");
      return;
    }
    setError(null);
    setStatus("uploading");
    try {
      const upload = await uploadDataset(file, seeds, window);
      setStatus("running");
      await analyzeJob(upload.job_id);
      router.push(`/results/${upload.job_id}`);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Unexpected error");
    }
  };

  return (
    <main className="min-h-screen px-[6vw] py-12 space-y-10">
      <div className="space-y-2">
        <p className="neo-badge bg-neo-yellow text-ink w-fit">Upload</p>
        <h1 className="font-display text-5xl text-neo-white">
          Upload transaction data
        </h1>
        <p className="text-neo-white/70 max-w-2xl">
          CSV columns required: Source_Wallet_ID, Dest_Wallet_ID, Timestamp,
          Amount, Token_Type.
        </p>
      </div>

      <section className="neo-panel p-8 space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <label className="uppercase text-sm">CSV File</label>
            <Input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <p className="text-xs text-neo-white/60">
              Max recommended: 500k edges per run (chunked ingest).
            </p>
          </div>
          <div className="space-y-3">
            <label className="uppercase text-sm">Time Window</label>
            <Select value={window} onChange={(e) => setWindow(e.target.value)}>
              <option value="1h">1 hour</option>
              <option value="6h">6 hours</option>
              <option value="24h">24 hours</option>
            </Select>
          </div>
        </div>
        <div className="space-y-3">
          <label className="uppercase text-sm">Illicit Seed Wallets</label>
          <Textarea
            placeholder="Paste one wallet ID per line"
            value={seeds}
            onChange={(e) => setSeeds(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <Button onClick={handleRun}>Run Analysis</Button>
          <Button variant="ghost" onClick={() => setSeeds("")}>
            Clear Seeds
          </Button>
          {status !== "idle" && (
            <div className="flex-1 min-w-[200px]">
              <Progress value={status === "uploading" ? 30 : 70} />
              <p className="text-xs mt-2 text-neo-white/70">
                {status === "uploading"
                  ? "Uploading dataset..."
                  : status === "running"
                  ? "Running graph mining..."
                  : "Error"}
              </p>
            </div>
          )}
        </div>
        {error && (
          <p className="text-sm text-neo-red border-2 border-black p-3 bg-ink">
            {error}
          </p>
        )}
      </section>
    </main>
  );
}
