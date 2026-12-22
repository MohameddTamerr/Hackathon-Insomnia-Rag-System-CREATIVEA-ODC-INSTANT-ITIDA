"""Retrieval benchmark that runs against this repo's own index.

Every item is a question a clinician or patient would ask plus a marker string that the
gold passage must contain. The marker is the guideline's own wording, so an item is scored
as a hit only when the retrieved passage actually states the recommendation.

Usage:
    python3 tests/bench.py            # prints the table and writes /tmp/bench.json
"""

import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend"))

import logging
logging.disable(logging.INFO)

import main as m  # noqa: E402

# (question, marker the gold passage must contain)
ITEMS = [
    ("Is melatonin recommended for chronic insomnia in adults?", "not use melatonin"),
    ("Is trazodone recommended for insomnia?", "not use trazodone"),
    ("Is diphenhydramine recommended for sleep?", "not use diphenhydramine"),
    ("Is valerian recommended for insomnia?", "Valerian"),
    ("Is cannabis recommended for insomnia?", "suggest against the use of cannabis"),
    ("Is suvorexant recommended for sleep maintenance insomnia?", "use suvorexant"),
    ("Is doxepin recommended for sleep maintenance?", "3 mg or 6 mg"),
    ("What is the first-line treatment for chronic insomnia?", "CBT-I over pharmacotherapy"),
    ("Is sleep hygiene recommended as a stand-alone treatment?", "stand-alone"),
    ("What is recommended for older adults with insomnia?", "older adults"),
    ("Is ramelteon recommended for sleep onset insomnia?", "ramelteon"),
    ("What is the recommended treatment for obstructive sleep apnea?", "CPAP"),
    ("Is light therapy recommended for insomnia?", "light therapy"),
    ("Is exercise recommended as a treatment for insomnia?", "exercise"),
    ("Is acupuncture recommended for insomnia?", "acupuncture"),
    ("What is recommended for shift workers with insomnia?", "shift work"),
    ("Is benzodiazepine use recommended for chronic insomnia?", "suggest against the use of"),
    ("Is CBT-I effective when delivered by group or self-help?", "guided self-help"),
    ("What are the diagnostic criteria for chronic insomnia disorder?", "criteria"),
    ("How is insomnia defined in the guidelines?", "insomnia disorder"),
]


def hits_at(ranked, marker, k):
    for item in ranked[:k]:
        if marker.lower() in (item.get("text") or "").lower():
            return True
    return False


def first_rank(ranked, marker):
    for rank, item in enumerate(ranked, start=1):
        if marker.lower() in (item.get("text") or "").lower():
            return rank
    return None


def run():
    m.initialize_pipeline()
    systems = {"dense": [], "bm25": [], "hybrid_rrf": [], "hybrid+rerank": []}

    for question, marker in ITEMS:
        dense = m.dense_retrieve(question, top_k=10)
        bm25 = m.bm25_retrieve(question, top_k=10)
        fused = m.rrf_hybrid_retrieve(question, dense_k=30, bm25_k=30, candidate_k=10)
        reranked = m.rerank_candidates(question, fused, final_k=10)
        systems["dense"].append((first_rank(dense, marker), hits_at(dense, marker, 3), hits_at(dense, marker, 5)))
        systems["bm25"].append((first_rank(bm25, marker), hits_at(bm25, marker, 3), hits_at(bm25, marker, 5)))
        systems["hybrid_rrf"].append((first_rank(fused, marker), hits_at(fused, marker, 3), hits_at(fused, marker, 5)))
        systems["hybrid+rerank"].append((first_rank(reranked, marker), hits_at(reranked, marker, 3), hits_at(reranked, marker, 5)))

    rows = []
    for name, results in systems.items():
        n = len(results)
        recall3 = sum(1 for _, r3, _ in results if r3) / n
        recall5 = sum(1 for _, _, r5 in results if r5) / n
        mrr = sum((1.0 / rank) for rank, _, _ in results if rank) / n
        rows.append({
            "system": name,
            "recall_at_3": round(recall3, 4),
            "recall_at_5": round(recall5, 4),
            "mrr_at_10": round(mrr, 4),
            "questions": n,
        })

    print(f"{'system':16s} {'Recall@3':>9s} {'Recall@5':>9s} {'MRR@10':>8s}")
    for row in rows:
        print(f"{row['system']:16s} {row['recall_at_3']:9.4f} {row['recall_at_5']:9.4f} {row['mrr_at_10']:8.4f}")
    json.dump({"items": ITEMS, "results": rows}, open("/tmp/bench.json", "w"), indent=1)
    return rows


if __name__ == "__main__":
    run()
