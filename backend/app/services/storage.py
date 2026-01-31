import json
import os
from pathlib import Path
from typing import Any, Dict

DATA_DIR = Path(__file__).resolve().parents[2] / "data"


def job_dir(job_id: str) -> Path:
    path = DATA_DIR / job_id
    path.mkdir(parents=True, exist_ok=True)
    return path


def write_json(path: Path, payload: Dict[str, Any]) -> None:
    with path.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, indent=2)


def read_json(path: Path) -> Dict[str, Any]:
    if not path.exists():
        return {}
    with path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def status_path(job_id: str) -> Path:
    return job_dir(job_id) / "status.json"


def results_path(job_id: str) -> Path:
    return job_dir(job_id) / "results.json"


def scores_path(job_id: str) -> Path:
    return job_dir(job_id) / "wallet_scores.csv"


def graph_path(job_id: str) -> Path:
    return job_dir(job_id) / "suspicious_graph.json"


def seeds_path(job_id: str) -> Path:
    return job_dir(job_id) / "seeds.txt"


def input_path(job_id: str) -> Path:
    return job_dir(job_id) / "transactions.csv"


def config_path(job_id: str) -> Path:
    return job_dir(job_id) / "config.json"


def set_status(job_id: str, status: str, message: str | None = None) -> None:
    payload = {"job_id": job_id, "status": status, "message": message}
    write_json(status_path(job_id), payload)


def get_status(job_id: str) -> Dict[str, Any]:
    return read_json(status_path(job_id))
