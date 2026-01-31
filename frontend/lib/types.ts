export type JobStatus = "pending" | "running" | "completed" | "failed";

export interface UploadResponse {
  job_id: string;
}

export interface AnalyzeResponse {
  job_id: string;
  status: JobStatus;
}

export interface JobResults {
  job_id: string;
  status: JobStatus;
  summary: {
    wallets: number;
    transactions: number;
    flagged_wallets: number;
    top_aggregator: string | null;
    top_fan_out: string | null;
  };
  scores: WalletScore[];
  graph: GraphPayload;
}

export interface WalletScore {
  wallet_id: string;
  suspicion_score: number;
  seed_proximity: number;
  fan_out: number;
  fan_in: number;
  peeling: number;
  time_delay: number;
  cycle: number;
  notes: string[];
}

export interface WalletDetail {
  wallet_id: string;
  score: WalletScore;
  in_stats: {
    total_amount: number;
    tx_count: number;
    unique_senders: number;
  };
  out_stats: {
    total_amount: number;
    tx_count: number;
    unique_receivers: number;
  };
  neighbors: GraphPayload;
}

export interface GraphPayload {
  nodes: Array<{
    id: string;
    score: number;
    label?: string;
  }>;
  edges: Array<{
    id: string;
    source: string;
    target: string;
    kind: "fan_out" | "fan_in" | "cycle" | "peeling" | "delay" | "normal";
    weight: number;
  }>;
}
