import uuid
from pathlib import Path
from typing import List

from fastapi import APIRouter, BackgroundTasks, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel

from app.services.analysis import AnalysisConfig, analyze
from app.services.storage import (
    config_path,
    get_status,
    graph_path,
    input_path,
    job_dir,
    results_path,
    scores_path,
    seeds_path,
    set_status,
    write_json,
)

router = APIRouter()


class AnalyzeRequest(BaseModel):
    job_id: str


@router.post("/upload")
async def upload(file: UploadFile = File(...), seeds: str = Form(""), window: str = Form("6h")):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported.")

    job_id = uuid.uuid4().hex
    job_dir(job_id)

    csv_path = input_path(job_id)
    contents = await file.read()
    csv_path.write_bytes(contents)

    seeds_path(job_id).write_text(seeds.strip(), encoding="utf-8")
    write_json(config_path(job_id), {"window": window, "top_k": 200})
    set_status(job_id, "pending")
    return {"job_id": job_id}


@router.post("/analyze")
async def analyze_job(payload: AnalyzeRequest, background_tasks: BackgroundTasks):
    job_id = payload.job_id
    if not input_path(job_id).exists():
        raise HTTPException(status_code=404, detail="Job not found.")
    status = get_status(job_id)
    if status.get("status") in {"running", "completed"}:
        return {"job_id": job_id, "status": status.get("status")}

    background_tasks.add_task(run_analysis, job_id)
    set_status(job_id, "running")
    return {"job_id": job_id, "status": "running"}


@router.get("/results/{job_id}")
def results(job_id: str):
    status = get_status(job_id)
    if not status:
        raise HTTPException(status_code=404, detail="Job not found.")
    if status.get("status") != "completed":
        return {"job_id": job_id, "status": status.get("status", "pending")}
    import json

    payload = json.loads(results_path(job_id).read_text(encoding="utf-8"))
    return JSONResponse(payload)


@router.get("/wallet/{job_id}/{wallet_id}")
def wallet_detail(job_id: str, wallet_id: str):
    status = get_status(job_id)
    if status.get("status") != "completed":
        raise HTTPException(status_code=404, detail="Results not ready.")
    result = results_path(job_id).read_text(encoding="utf-8")
    import json

    payload = json.loads(result)
    score_map = {item["wallet_id"]: item for item in payload.get("scores", [])}
    stats = payload.get("wallet_stats", {})
    if wallet_id not in score_map:
        raise HTTPException(status_code=404, detail="Wallet not found.")
    return {
        "wallet_id": wallet_id,
        "score": score_map[wallet_id],
        "in_stats": stats.get(wallet_id, {}).get("in_stats", {}),
        "out_stats": stats.get(wallet_id, {}).get("out_stats", {}),
        "neighbors": payload.get("graph", {"nodes": [], "edges": []}),
    }


@router.get("/export/{job_id}/scores")
def export_scores(job_id: str):
    if not scores_path(job_id).exists():
        raise HTTPException(status_code=404, detail="Scores not found.")
    return FileResponse(scores_path(job_id), filename="wallet_scores.csv")


@router.get("/export/{job_id}/graph")
def export_graph(job_id: str):
    if not graph_path(job_id).exists():
        raise HTTPException(status_code=404, detail="Graph not found.")
    return FileResponse(graph_path(job_id), filename="suspicious_graph.json")


def run_analysis(job_id: str):
    try:
        seeds_raw = seeds_path(job_id).read_text(encoding="utf-8")
        seeds = [s.strip() for s in seeds_raw.splitlines() if s.strip()]
        config_raw = config_path(job_id).read_text(encoding="utf-8")
        import json

        config_json = json.loads(config_raw)
        config = AnalysisConfig(**config_json)
        scores, graph, stats, tx_count = analyze(input_path(job_id), seeds, config)

        scores["suspicion_score"] = scores["suspicion_score"].round(2)
        scores.to_csv(scores_path(job_id), index=False)
        write_json(graph_path(job_id), graph)

        summary = {
            "wallets": int(scores.shape[0]),
            "transactions": int(tx_count),
            "flagged_wallets": int((scores["suspicion_score"] > 70).sum()),
            "top_aggregator": scores.sort_values("fan_in", ascending=False).head(1)["wallet_id"].tolist()[0]
            if scores.shape[0] > 0
            else None,
            "top_fan_out": scores.sort_values("fan_out", ascending=False).head(1)["wallet_id"].tolist()[0]
            if scores.shape[0] > 0
            else None,
        }

        result_payload = {
            "job_id": job_id,
            "status": "completed",
            "summary": summary,
            "scores": scores.to_dict(orient="records"),
            "graph": graph,
            "wallet_stats": stats,
        }
        write_json(results_path(job_id), result_payload)
        set_status(job_id, "completed")
    except Exception as exc:
        set_status(job_id, "failed", message=str(exc))
