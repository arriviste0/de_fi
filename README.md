# Smurfing Hunter

Senior full-stack + data science hackathon-ready web app to detect fan-out / fan-in laundering in blockchain transaction graphs.

## Architecture (High-Level)

```
                ┌─────────────────────────────┐
                │         Frontend            │
                │ Next.js 14 + Tailwind + UI  │
                │ Upload → Results → Graph    │
                └──────────────┬──────────────┘
                               │ HTTP
                               ▼
                ┌─────────────────────────────┐
                │          Backend            │
                │ FastAPI + NetworkX          │
                │ /upload /analyze /results   │
                └──────────────┬──────────────┘
                               │
                               ▼
                ┌─────────────────────────────┐
                │        Job Storage          │
                │ CSV + JSON + Scores + Graph │
                └─────────────────────────────┘
```

## Repo Structure

```
/frontend          Next.js 14 (App Router) + Tailwind
/backend           FastAPI + NetworkX analytics
docker-compose.yml
Makefile
```

## Quick Start

### One-command (Docker)
```
make dev
```

Frontend: http://localhost:3000  
Backend:  http://localhost:8000

### Local (no Docker)
```
make backend
make frontend
```

### Generate Sample Data
```
make sample
```
Sample CSV is written to `backend/data/sample_transactions.csv`.

## API Contracts

- `POST /api/upload`
  - multipart form fields: `file` (CSV), `seeds` (text), `window` (`1h|6h|24h`)
  - returns `{ job_id }`
- `POST /api/analyze`
  - body: `{ "job_id": "..." }`
  - returns `{ job_id, status }`
- `GET /api/results/{job_id}`
  - returns summary, scores, and graph when complete
- `GET /api/wallet/{job_id}/{wallet_id}`
  - wallet explanation + stats
- `GET /api/export/{job_id}/scores`
  - CSV download
- `GET /api/export/{job_id}/graph`
  - JSON graph download

## Scoring Overview (Baseline)

Suspicion score (0–100) is based on:

- **Seed Proximity**: Personalized PageRank from illicit seeds.
- **Fan-out**: out-degree + entropy + burstiness (windowed).
- **Fan-in**: in-degree + entropy + compression (windowed).
- **Peeling**: decay ratio near 1 with limited out-degree.
- **Time Delay**: longer in→out delays increase score.
- **Cycle**: SCC membership or short-cycle participation.

Final score is a sigmoid-weighted combination of the above and normalized to 0–100.

## UI Walkthrough

- **Landing**: intro + CTA
- **Upload**: CSV + illicit seeds + time window
- **Results**: KPIs + wallet table + per-wallet explanation
- **Graph View**: interactive React Flow subgraph
- **Exports**: wallet_scores.csv + suspicious_graph.json

## Assumptions & Limitations

- Wallet IDs are treated as string identifiers (e.g., MetaMask-like addresses).
- Time windows use timestamp flooring and do not adjust for chain-specific block times.
- Graph analytics use a directed graph with aggregated edges (not full multigraph).
- For 500k+ edges, chunked CSV load is used; subgraph extraction is limited to top-K nodes.

## Hackathon Requirements Mapping

- Fan-out/fan-in detection ✅
- Cycles ✅
- Peeling chains ✅
- Time-delay hops ✅
- Seed proximity ✅
- Explainable scoring ✅
- Interactive graph visualization ✅

## Screenshots

Add screenshots after running locally.

