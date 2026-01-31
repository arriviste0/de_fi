import math
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, Iterable, List, Tuple

import networkx as nx
import numpy as np
import pandas as pd


@dataclass
class AnalysisConfig:
    window: str
    top_k: int = 200


def load_edges(csv_path: Path, chunksize: int = 200_000) -> pd.DataFrame:
    chunks: List[pd.DataFrame] = []
    for chunk in pd.read_csv(csv_path, chunksize=chunksize):
        expected = {
            "Source_Wallet_ID",
            "Dest_Wallet_ID",
            "Timestamp",
            "Amount",
            "Token_Type"
        }
        if not expected.issubset(chunk.columns):
            raise ValueError("CSV missing required columns.")
        chunk = chunk[list(expected)].copy()
        chunk["Timestamp"] = pd.to_datetime(chunk["Timestamp"])
        chunk["Amount"] = pd.to_numeric(chunk["Amount"], errors="coerce").fillna(0.0)
        chunks.append(chunk)
    return pd.concat(chunks, ignore_index=True)


def build_graph(df: pd.DataFrame) -> nx.DiGraph:
    graph = nx.DiGraph()
    for row in df.itertuples(index=False):
        graph.add_edge(
            row.Source_Wallet_ID,
            row.Dest_Wallet_ID,
            amount=row.Amount,
            timestamp=row.Timestamp
        )
    return graph


def _entropy(values: Iterable[float]) -> float:
    values = np.array(list(values))
    if len(values) <= 1 or values.sum() == 0:
        return 0.0
    probs = values / values.sum()
    ent = -(probs * np.log(probs + 1e-9)).sum()
    return float(ent / math.log(len(values)))


def _normalize(series: pd.Series) -> pd.Series:
    if series.max() == series.min():
        return pd.Series([0.0] * len(series), index=series.index)
    return (series - series.min()) / (series.max() - series.min())


def compute_window_stats(df: pd.DataFrame, window: str) -> pd.DataFrame:
    df = df.copy()
    df["window"] = df["Timestamp"].dt.floor(window)
    out_group = df.groupby(["Source_Wallet_ID", "window", "Dest_Wallet_ID"])["Amount"].sum().reset_index()
    in_group = df.groupby(["Dest_Wallet_ID", "window", "Source_Wallet_ID"])["Amount"].sum().reset_index()

    out_degree = out_group.groupby(["Source_Wallet_ID", "window"])["Dest_Wallet_ID"].nunique().reset_index(name="out_deg")
    in_degree = in_group.groupby(["Dest_Wallet_ID", "window"])["Source_Wallet_ID"].nunique().reset_index(name="in_deg")

    out_entropy = out_group.groupby(["Source_Wallet_ID", "window"])["Amount"].apply(_entropy).reset_index(name="out_entropy")
    in_entropy = in_group.groupby(["Dest_Wallet_ID", "window"])["Amount"].apply(_entropy).reset_index(name="in_entropy")

    burst = df.groupby(["Source_Wallet_ID", "window"]).size().reset_index(name="tx_count")

    out_stats = out_degree.merge(out_entropy, on=["Source_Wallet_ID", "window"]).merge(burst, on=["Source_Wallet_ID", "window"])
    in_stats = in_degree.merge(in_entropy, on=["Dest_Wallet_ID", "window"])

    out_stats = out_stats.rename(columns={"Source_Wallet_ID": "wallet"})
    in_stats = in_stats.rename(columns={"Dest_Wallet_ID": "wallet"})

    out_agg = out_stats.groupby("wallet")[["out_deg", "out_entropy", "tx_count"]].max().reset_index()
    in_agg = in_stats.groupby("wallet")[["in_deg", "in_entropy"]].max().reset_index()
    return out_agg.merge(in_agg, on="wallet", how="outer").fillna(0.0)


def compute_peeling_scores(df: pd.DataFrame) -> pd.Series:
    totals_in = df.groupby("Dest_Wallet_ID")["Amount"].sum()
    totals_out = df.groupby("Source_Wallet_ID")["Amount"].sum()
    ratio = (totals_out / totals_in).replace([np.inf, -np.inf], 0).fillna(0)
    peeling = ratio.apply(lambda r: max(0.0, 1.0 - abs(1.0 - r) / 0.2) if 0.8 <= r <= 1.0 else 0.0)
    return peeling


def compute_time_delay(df: pd.DataFrame, window_hours: float) -> pd.Series:
    df_sorted = df.sort_values("Timestamp")
    out_times = df_sorted.groupby("Source_Wallet_ID")["Timestamp"].min()
    in_times = df_sorted.groupby("Dest_Wallet_ID")["Timestamp"].max()
    delay = (in_times - out_times).dt.total_seconds().div(3600).fillna(0)
    score = 1.0 - np.exp(-delay / max(window_hours, 1.0))
    return score.clip(0, 1)


def compute_cycle_scores(graph: nx.DiGraph) -> pd.Series:
    scores: Dict[str, float] = {}
    for scc in nx.strongly_connected_components(graph):
        if len(scc) > 1:
            for node in scc:
                scores[node] = 1.0
    return pd.Series(scores)


def compute_seed_ppr(graph: nx.DiGraph, seeds: List[str]) -> pd.Series:
    personalization = {node: 0.0 for node in graph.nodes}
    for seed in seeds:
        if seed in personalization:
            personalization[seed] = 1.0
    if sum(personalization.values()) == 0:
        return pd.Series({node: 0.0 for node in graph.nodes})
    ppr = nx.pagerank(graph, personalization=personalization, alpha=0.85)
    return pd.Series(ppr)


def build_scores(df: pd.DataFrame, graph: nx.DiGraph, seeds: List[str], window: str) -> pd.DataFrame:
    window_stats = compute_window_stats(df, window)
    peeling = compute_peeling_scores(df)
    time_delay = compute_time_delay(df, window_hours=_window_to_hours(window))
    cycle = compute_cycle_scores(graph)
    ppr = compute_seed_ppr(graph, seeds)

    scores = window_stats.set_index("wallet")
    scores["peeling"] = peeling
    scores["time_delay"] = time_delay
    scores["cycle"] = cycle
    scores["seed_proximity"] = ppr
    scores = scores.fillna(0.0)

    scores["fan_out"] = _normalize(np.log1p(scores["out_deg"]) + scores["out_entropy"] + _normalize(scores["tx_count"]))
    scores["fan_in"] = _normalize(np.log1p(scores["in_deg"]) + scores["in_entropy"])

    weighted = (
        2.2 * scores["seed_proximity"]
        + 1.2 * scores["fan_out"]
        + 1.2 * scores["fan_in"]
        + 1.0 * scores["peeling"]
        + 0.8 * scores["time_delay"]
        + 0.6 * scores["cycle"]
    )
    suspicion = 1 / (1 + np.exp(-4 * (weighted - weighted.mean())))
    scores["suspicion_score"] = _normalize(pd.Series(suspicion, index=scores.index)) * 100

    return scores.reset_index().rename(columns={"wallet": "wallet_id"})


def build_notes(row: pd.Series) -> List[str]:
    notes: List[str] = []
    if row["seed_proximity"] > 0.4:
        notes.append("High proximity to illicit seeds (PPR).")
    if row["fan_out"] > 0.6:
        notes.append("Fan-out burst with high entropy distribution.")
    if row["fan_in"] > 0.6:
        notes.append("Fan-in aggregation from multiple senders.")
    if row["peeling"] > 0.5:
        notes.append("Peeling-like decay across hops.")
    if row["time_delay"] > 0.5:
        notes.append("Delayed hop timing pattern.")
    if row["cycle"] > 0.1:
        notes.append("Cycle/SCC involvement.")
    return notes


def extract_subgraph(
    df: pd.DataFrame,
    scores: pd.DataFrame,
    seeds: List[str],
    top_k: int
) -> Dict[str, List[Dict[str, object]]]:
    top_nodes = set(scores.sort_values("suspicion_score", ascending=False).head(top_k)["wallet_id"])
    nodes = top_nodes.union(seeds)

    edges = df[df["Source_Wallet_ID"].isin(nodes) & df["Dest_Wallet_ID"].isin(nodes)].copy()
    edges["id"] = edges.index.astype(str)

    score_map = scores.set_index("wallet_id")
    node_payload = [
        {"id": node, "score": float(score_map.loc[node, "suspicion_score"]) if node in score_map.index else 0.0}
        for node in nodes
    ]

    edge_payload = []
    for row in edges.itertuples(index=False):
        kind = "normal"
        src_score = score_map.loc[row.Source_Wallet_ID] if row.Source_Wallet_ID in score_map.index else None
        dst_score = score_map.loc[row.Dest_Wallet_ID] if row.Dest_Wallet_ID in score_map.index else None
        if src_score is not None and src_score["fan_out"] > 0.6:
            kind = "fan_out"
        if dst_score is not None and dst_score["fan_in"] > 0.6:
            kind = "fan_in"
        if src_score is not None and src_score["peeling"] > 0.6:
            kind = "peeling"
        if src_score is not None and src_score["time_delay"] > 0.6:
            kind = "delay"
        if src_score is not None and src_score["cycle"] > 0.1:
            kind = "cycle"
        edge_payload.append(
            {
                "id": str(row.id),
                "source": row.Source_Wallet_ID,
                "target": row.Dest_Wallet_ID,
                "kind": kind,
                "weight": float(max(1.0, math.log1p(row.Amount)))
            }
        )

    return {"nodes": node_payload, "edges": edge_payload}


def build_wallet_stats(df: pd.DataFrame) -> Dict[str, Dict[str, object]]:
    in_stats = df.groupby("Dest_Wallet_ID").agg(
        total_amount=("Amount", "sum"),
        tx_count=("Amount", "size"),
        unique_senders=("Source_Wallet_ID", "nunique")
    )
    out_stats = df.groupby("Source_Wallet_ID").agg(
        total_amount=("Amount", "sum"),
        tx_count=("Amount", "size"),
        unique_receivers=("Dest_Wallet_ID", "nunique")
    )
    stats = {}
    wallets = set(in_stats.index).union(out_stats.index)
    for wallet in wallets:
        stats[wallet] = {
            "in_stats": in_stats.loc[wallet].to_dict() if wallet in in_stats.index else {
                "total_amount": 0.0,
                "tx_count": 0,
                "unique_senders": 0
            },
            "out_stats": out_stats.loc[wallet].to_dict() if wallet in out_stats.index else {
                "total_amount": 0.0,
                "tx_count": 0,
                "unique_receivers": 0
            }
        }
    return stats


def analyze(
    csv_path: Path,
    seeds: List[str],
    config: AnalysisConfig
) -> Tuple[pd.DataFrame, Dict, Dict, int]:
    df = load_edges(csv_path)
    graph = build_graph(df)
    scores = build_scores(df, graph, seeds, config.window)
    scores["notes"] = scores.apply(build_notes, axis=1)
    subgraph = extract_subgraph(df, scores, seeds, config.top_k)
    stats = build_wallet_stats(df)
    return scores, subgraph, stats, int(df.shape[0])


def _window_to_hours(window: str) -> float:
    if window.endswith("h"):
        return float(window.replace("h", ""))
    if window.endswith("d"):
        return float(window.replace("d", "")) * 24
    return 6.0
