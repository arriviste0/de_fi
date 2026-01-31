import csv
import random
from datetime import datetime, timedelta
from pathlib import Path

random.seed(42)

OUTPUT = Path(__file__).resolve().parents[1] / "data" / "sample_transactions.csv"
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

wallets = [f"wallet_{i:04d}" for i in range(800)]
seeds = ["illicit_seed_1", "illicit_seed_2", "illicit_seed_3"]
wallets.extend(seeds)

start = datetime.utcnow() - timedelta(days=2)

def rand_ts():
    return start + timedelta(minutes=random.randint(0, 48 * 60))

rows = []

# Normal traffic
for _ in range(2000):
    src, dst = random.sample(wallets, 2)
    rows.append([src, dst, rand_ts().isoformat(), round(random.uniform(10, 500), 2), "USDT"])

# Fan-out from seeds
fan_out_layer = []
for seed in seeds:
    for i in range(30):
        mule = f"mule_{seed}_{i}"
        fan_out_layer.append(mule)
        amount = round(random.uniform(200, 600), 2)
        rows.append([seed, mule, rand_ts().isoformat(), amount, "USDT"])

# Second layer fan-out
layer2 = []
for mule in fan_out_layer:
    for i in range(3):
        hop = f"layer2_{mule}_{i}"
        layer2.append(hop)
        amount = round(random.uniform(150, 450), 2)
        rows.append([mule, hop, rand_ts().isoformat(), amount, "USDT"])

# Fan-in to aggregator
aggregator = "aggregator_wallet"
for hop in layer2:
    amount = round(random.uniform(120, 430), 2)
    rows.append([hop, aggregator, rand_ts().isoformat(), amount, "USDT"])

# Peeling chain
chain_start = "peel_start"
prev = chain_start
amount = 1000.0
for i in range(8):
    nxt = f"peel_{i}"
    amount *= 0.96
    rows.append([prev, nxt, rand_ts().isoformat(), round(amount, 2), "USDT"])
    prev = nxt

with OUTPUT.open("w", newline="", encoding="utf-8") as handle:
    writer = csv.writer(handle)
    writer.writerow(["Source_Wallet_ID", "Dest_Wallet_ID", "Timestamp", "Amount", "Token_Type"])
    writer.writerows(rows)

print(f"Sample dataset written to {OUTPUT}")
