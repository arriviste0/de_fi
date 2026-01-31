import type { AnalyzeResponse, JobResults, UploadResponse, WalletDetail } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export async function uploadDataset(
  file: File,
  seeds: string,
  window: string
): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("seeds", seeds);
  form.append("window", window);

  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: form
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export async function analyzeJob(jobId: string): Promise<AnalyzeResponse> {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_id: jobId })
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export async function getResults(jobId: string): Promise<JobResults> {
  const res = await fetch(`${API_BASE}/api/results/${jobId}`, {
    cache: "no-store"
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}

export async function getWallet(jobId: string, walletId: string): Promise<WalletDetail> {
  const res = await fetch(`${API_BASE}/api/wallet/${jobId}/${walletId}`, {
    cache: "no-store"
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return res.json();
}
