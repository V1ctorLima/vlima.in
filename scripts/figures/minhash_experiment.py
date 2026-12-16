"""
Reproducible experiment behind "Finding duplicate alerts with MinHash and LSH".

Generates a synthetic alert queue (no real data), then measures:
  1. how close MinHash's Jaccard estimate is to the exact value, per num_perm;
  2. how many groups LSH finds, with and without normalising entity values.

Usage: pip install datasketch && python3 scripts/figures/minhash_experiment.py
Writes scripts/figures/minhash_results.json.
"""
import json
import random
import re
import statistics
import time
from pathlib import Path

from datasketch import MinHash, MinHashLSH

random.seed(7)

USERS = [f"{a}.{b}" for a in ["ana", "bruno", "carla", "diego", "elena", "felipe", "gabi", "hugo", "iris", "joao"] for b in ["silva", "costa", "lima", "souza", "rocha"]]
HOSTS = [f"{p}-{n:03d}" for p in ["wks", "srv", "lap", "db", "k8s-node"] for n in range(1, 60)]
PROCS = ["powershell.exe", "cmd.exe", "rundll32.exe", "regsvr32.exe", "mshta.exe", "wscript.exe", "certutil.exe", "bitsadmin.exe"]
BUCKETS = ["finance-exports", "hr-docs", "backups-prod", "ml-datasets", "logs-archive"]
COUNTRIES = ["NL", "BR", "US", "SG", "RO", "NG", "VN"]


def ip():
    return f"{random.randint(11, 223)}.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}"


def h(n=12):
    return "".join(random.choice("0123456789abcdef") for _ in range(n))


TEMPLATES = [
    lambda: f"Suspicious PowerShell encoded command on host {random.choice(HOSTS)} by user {random.choice(USERS)} parent {random.choice(PROCS)} cmdline -enc {h(24)}",
    lambda: f"Impossible travel sign-in for {random.choice(USERS)} from {ip()} country {random.choice(COUNTRIES)} after login from {ip()} within {random.randint(5, 90)} minutes",
    lambda: f"Multiple failed MFA pushes for user {random.choice(USERS)} source ip {ip()} count {random.randint(5, 40)} in 10 minutes",
    lambda: f"S3 bucket {random.choice(BUCKETS)} policy changed to allow public read by role deploy-{h(6)} from {ip()}",
    lambda: f"New service installed on {random.choice(HOSTS)} service name svc{h(5)} binary path C:\\Windows\\Temp\\{h(8)}.exe",
    lambda: f"LSASS memory access by {random.choice(PROCS)} on host {random.choice(HOSTS)} pid {random.randint(1000, 9000)} granted access 0x1010",
    lambda: f"Outbound connection to newly registered domain {h(9)}.top from {random.choice(HOSTS)} process {random.choice(PROCS)} port 443",
    lambda: f"Kubernetes pod exec into namespace payments pod api-{h(5)} by user {random.choice(USERS)} command /bin/sh",
    lambda: f"Mass file download from drive by {random.choice(USERS)} files {random.randint(200, 3000)} in {random.randint(5, 30)} minutes from {ip()}",
    lambda: f"Certutil used to download file on {random.choice(HOSTS)} url http://{ip()}/{h(6)}.bin user {random.choice(USERS)}",
    lambda: f"Access key created for root account from {ip()} user agent aws-cli/{random.randint(1, 2)}.{random.randint(0, 30)}",
    lambda: f"Scheduled task created on {random.choice(HOSTS)} task name Update{h(4)} action {random.choice(PROCS)} trigger at logon",
]

N = 3000
alerts = []
for _ in range(N):
    t = random.randrange(len(TEMPLATES))
    alerts.append((t, TEMPLATES[t]()))

NORMALISERS = [
    (re.compile(r"\b\d{1,3}(?:\.\d{1,3}){3}\b"), "<ip>"),
    (re.compile(r"\b0x[0-9a-f]+\b", re.I), "<hex>"),
    (re.compile(r"\b[0-9a-f]{5,}\b", re.I), "<id>"),
    (re.compile(r"\b\d+\b"), "<n>"),
]


def normalise(text):
    text = text.lower()
    for rx, rep in NORMALISERS:
        text = rx.sub(rep, text)
    return text


def shingles(text, k=2):
    toks = re.findall(r"[^\s]+", text.lower())
    return {" ".join(toks[i:i + k]) for i in range(len(toks) - k + 1)}


def minhash(sh, num_perm):
    m = MinHash(num_perm=num_perm, seed=1)
    for s in sh:
        m.update(s.encode())
    return m


def jaccard(a, b):
    return len(a & b) / len(a | b) if a | b else 1.0


results = {"n_alerts": N, "n_templates": len(TEMPLATES)}

# 1. estimation error vs num_perm, on 400 random pairs (mixed similar / dissimilar)
pairs = []
for _ in range(400):
    i = random.randrange(N)
    same = [j for j, (t, _) in enumerate(alerts) if t == alerts[i][0] and j != i]
    j = random.choice(same) if random.random() < 0.5 else random.randrange(N)
    pairs.append((i, j))
err = []
for p in [16, 32, 64, 128, 256]:
    e = []
    for i, j in pairs:
        a, b = shingles(normalise(alerts[i][1])), shingles(normalise(alerts[j][1]))
        e.append(abs(minhash(a, p).jaccard(minhash(b, p)) - jaccard(a, b)))
    e.sort()
    err.append({"num_perm": p, "mean_abs_error": round(statistics.mean(e), 4), "p90": round(e[int(len(e) * 0.9)], 4)})
results["error_by_num_perm"] = err


# 2. grouping with LSH, raw vs normalised text
def group(texts, threshold=0.5, num_perm=128):
    t0 = time.perf_counter()
    lsh = MinHashLSH(threshold=threshold, num_perm=num_perm)
    sigs = []
    parent = list(range(len(texts)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for idx, text in enumerate(texts):
        m = minhash(shingles(text), num_perm)
        for other in lsh.query(m):
            parent[find(idx)] = find(int(other))
        lsh.insert(str(idx), m)
        sigs.append(m)
    groups = {}
    for idx in range(len(texts)):
        groups.setdefault(find(idx), []).append(idx)
    elapsed = time.perf_counter() - t0
    pure = sum(1 for g in groups.values() if len({alerts[i][0] for i in g}) == 1)
    return {"groups": len(groups), "pure_groups": pure, "seconds": round(elapsed, 2)}


results["raw"] = group([a for _, a in alerts])
results["normalised"] = group([normalise(a) for _, a in alerts])

Path(__file__).with_name("minhash_results.json").write_text(json.dumps(results, indent=2))
print(json.dumps(results, indent=2))
