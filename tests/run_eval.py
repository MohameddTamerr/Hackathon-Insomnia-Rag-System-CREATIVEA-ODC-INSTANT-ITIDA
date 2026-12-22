import sys, os, json, textwrap
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "backend"))
import logging
logging.disable(logging.INFO)
import main as m
from eval_questions import QUESTIONS

m.initialize_pipeline()
out = []
for tag, q in QUESTIONS:
    resp = m.chat_endpoint(m.ChatRequest(question=q))
    ev = [{"page": e.get("page"), "source": e.get("source"), "chunk_id": e.get("chunk_id"),
           "dense": round(e.get("dense_score", 0.0), 3), "fusion": round(e.get("fusion_score", 0.0), 5),
           "text": (e.get("text") or "")[:220]} for e in resp.get("evidence", [])[:3]]
    out.append({"tag": tag, "q": q, "confidence": resp.get("confidence"),
                "risk": (resp.get("risk_assessment") or {}).get("risk_level"),
                "answer": resp.get("answer"), "evidence": ev,
                "assessment": resp.get("evidence_assessment")})
    print("="*100)
    print(f"[{tag}] {q}\n  confidence={resp.get('confidence')} risk={(resp.get('risk_assessment') or {}).get('risk_level')}")
    print(textwrap.indent((resp.get("answer") or "")[:900], "  | "))
    for i, e in enumerate(ev, 1):
        print(f"  [{i}] {e['source']} p{e['page']} dense={e['dense']} :: {e['text'][:150].replace(chr(10),' ')}")
json.dump(out, open(os.environ.get("EVAL_OUT", "/tmp/eval_before.json"), "w"), ensure_ascii=False, indent=1)
