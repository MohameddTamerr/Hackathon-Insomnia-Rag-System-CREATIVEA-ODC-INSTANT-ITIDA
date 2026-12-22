"""Evidence-grounded answer layer for Somnus.

Everything in this module works on the retrieved chunks themselves: it splits them into
sentences, scores those sentences against the question, quotes the best ones verbatim and
derives a confidence level from how well the retrieved evidence actually covers the
question. There is no per-intent canned answer here, and nothing is written that is not in
a retrieved passage.

The module is deliberately dependency-free (standard library only) so it can be unit-tested
without loading the embedding model.
"""

import math
import re
from typing import Any, Dict, Iterable, List, Tuple

# -----------------------------------------------------------------------------
# Tokenisation and corpus statistics
# -----------------------------------------------------------------------------
STOPWORDS = set(
    """a an the and or but if then than that this these those of in on at to for from with
    without by as is are was were be been being do does did not no nor so such can could
    should would may might will shall have has had it its their they them we you your i my
    me our us he she his her there here what which who whom how when where why about into
    over under more most less least also any all some each other only own same very just
    too both either neither per vs versus using used use then thus therefore however
    although because while during within across among between there's what's i'm i've
    don't doesn't didn't isn't aren't it's let's please tell give show say says said
    mean means meant kind kinds type types exactly actually really even still get gets got
    make makes made need needs know want wants many much often long usually
    typically sometimes""".split()
)

# Words that carry no discriminating power for this corpus: every chunk is about insomnia
# and guidelines, so matching them says nothing about whether the corpus answers the
# question.
CLINICAL_GENERIC = set(
    """insomnia sleep guideline guidelines recommend recommended recommendation
    recommendations treatment treatments clinical practice patient patients adult adults
    chronic disorder manage management help work works good best way thing things""".split()
)

WORD_RE = re.compile(r"[a-zA-Z0-9\u0600-\u06FF]+(?:[-'][a-zA-Z0-9\u0600-\u06FF]+)*")

_corpus_idf: Dict[str, float] = {}
_corpus_df: Dict[str, int] = {}
_corpus_vocab: set = set()
_corpus_stems: set = set()
_corpus_size = 0


def stem(word: str) -> str:
    """Very light suffix stripping, enough to match dosed/dose and antibiotics/antibiotic."""
    w = word.lower()
    for suffix in ("ing", "edly", "ed", "es", "s", "ly", "al"):
        if w.endswith(suffix) and len(w) - len(suffix) >= 4:
            return w[: -len(suffix)]
    return w


def tokenize(text: str) -> List[str]:
    return [t.lower() for t in WORD_RE.findall(str(text or ""))]


def build_corpus_stats(chunks: Iterable[Dict[str, Any]]) -> None:
    """Cache document frequencies and IDF over the whole index (once per process)."""
    global _corpus_idf, _corpus_df, _corpus_size, _corpus_vocab, _corpus_stems
    df: Dict[str, int] = {}
    n = 0
    for chunk in chunks:
        n += 1
        for tok in set(tokenize(chunk.get("text", ""))):
            df[tok] = df.get(tok, 0) + 1
    _corpus_df = df
    _corpus_vocab = set(df.keys())
    _corpus_stems = {stem(t) for t in _corpus_vocab}
    _corpus_size = max(n, 1)
    _corpus_idf = {t: math.log((_corpus_size + 1) / (c + 1)) + 1.0 for t, c in df.items()}


def idf(term: str) -> float:
    if term in _corpus_idf:
        return _corpus_idf[term]
    # A term that never occurs in the corpus is maximally informative: if the question
    # hangs on it, the corpus cannot answer.
    return math.log(_corpus_size + 1) + 1.0 if _corpus_size else 1.0


def document_frequency(term: str) -> int:
    return _corpus_df.get(term, 0)


def _candidate_forms(term: str) -> set:
    forms = {term, stem(term)}
    if term.endswith("ed"):
        forms.update({term[:-1], term[:-2], term[:-2] + "e"})
    if term.endswith("ing"):
        forms.update({term[:-3], term[:-3] + "e"})
    if term.endswith("s"):
        forms.update({term[:-1], term[:-2]})
    return {f for f in forms if len(f) >= 3}


def corpus_mentions(term: str) -> bool:
    """True when the term (or an inflected form of it) appears anywhere in the corpus."""
    if term in _corpus_vocab:
        return True
    for form in _candidate_forms(term):
        if form in _corpus_vocab or stem(form) in _corpus_stems:
            return True
    return False


def never_mentioned(terms: List[str]) -> List[str]:
    """Question terms the corpus has no word for at all, most informative first."""
    absent = [t for t in terms if not corpus_mentions(t)]
    absent.sort(key=lambda t: idf(t), reverse=True)
    return absent


def absent_share(terms: List[str]) -> float:
    """IDF share of the question carried by terms the corpus never mentions."""
    if not terms:
        return 0.0
    total = sum(idf(t) for t in terms)
    if total <= 0:
        return 0.0
    return sum(idf(t) for t in never_mentioned(terms)) / total


def query_terms(query: str) -> List[str]:
    terms = []
    for tok in tokenize(query):
        if len(tok) < 3 or tok in STOPWORDS:
            continue
        if tok not in terms:
            terms.append(tok)
    return terms


def distinctive_terms(query: str) -> List[str]:
    """Query terms that can discriminate an answer, with corpus-generic words dropped.

    Falls back to the plain term list when every term is generic (e.g. "what is insomnia").
    """
    terms = query_terms(query)
    distinct = [t for t in terms if t not in CLINICAL_GENERIC]
    return distinct or terms


# -----------------------------------------------------------------------------
# Sentence handling
# -----------------------------------------------------------------------------
ABBREVIATIONS = {
    "e.g", "i.e", "vs", "et al", "no", "dr", "mr", "mrs", "ms", "fig", "p", "pp", "cf",
    "approx", "incl", "ca", "st", "ref", "refs", "vol", "suppl", "min", "max", "hr", "hrs",
}

SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9(\"'])")

# Lines that are page furniture rather than clinical content.
NOISE_RE = re.compile(
    r"(VA/DOD Clinical Practice Guideline for the Management|Page \d+ of \d+|"
    r"Journal of Clinical Sleep Medicine|Downloaded from|All rights reserved|"
    r"^\d+\s*\|\s*SLEEPJ|Copyright|doi:|www\.|https?:|"
    r"Reviewed, New|Not reviewed, Deleted|Weak (?:for|against) Reviewed|"
    r"Strong (?:for|against) Reviewed|Neither for nor against|New-added|New-replaced|"
    r"See Recommendations? \d+|See Recommendation \d+ and \d+)",
    re.IGNORECASE,
)

TABLE_JUNK_RE = re.compile(
    r"(Reviewed, New-added|Not reviewed, Deleted|New-replaced|Neither for nor against|"
    r"\bNA\b\s*$|Additional\.$|See Recommendations?)",
    re.IGNORECASE,
)

MAX_QUOTE_WORDS = 45


TRAILING_JUNK_RE = re.compile(
    r"\s*(?:Weak|Strong)\s+(?:for|against)\b.*$|"
    r"\s*Reviewed,.*$|\s*New-(?:added|replaced).*$|\s*Additional\.$|"
    r"\s*See Recommendations?.*$",
    re.IGNORECASE,
)


def trim_quote(sentence: str, max_words: int = MAX_QUOTE_WORDS) -> str:
    """Keep a quote readable: drop trailing table columns, cut on a sentence boundary."""
    sentence = TRAILING_JUNK_RE.sub("", sentence).strip().rstrip(",;:")
    words = sentence.split()
    if len(words) <= max_words:
        return sentence
    # Prefer a sentence boundary inside the limit.
    cut = " ".join(words[:max_words])
    for marker in (". ", "; "):
        idx = cut.rfind(marker)
        if idx > len(cut) * 0.5:
            return cut[: idx + 1].strip()
    return cut.rstrip(",;:") + "…"


def split_sentences(text: str) -> List[str]:
    cleaned = re.sub(r"\s+", " ", str(text or "")).strip()
    if not cleaned:
        return []
    # Protect common abbreviations from the splitter.
    guarded = cleaned
    for abbr in ABBREVIATIONS:
        guarded = re.sub(rf"\b{re.escape(abbr)}\.", abbr.replace(".", "§") + "§", guarded, flags=re.IGNORECASE)
    guarded = re.sub(r"\b([A-Z])\.", r"\1§", guarded)  # initials, e.g. "M. J. Sateia"
    parts = SENTENCE_SPLIT_RE.split(guarded)
    out = []
    for part in parts:
        restored = part.replace("§", ".")
        restored = restored.strip()
        if len(restored.split()) >= 4:
            out.append(restored)
    return out


def is_noise(sentence: str) -> bool:
    return bool(NOISE_RE.search(sentence))


RECOMMENDATION_RE = re.compile(
    r"\b(we suggest|we recommend|is recommended|are recommended|not recommended|"
    r"suggest against|recommend against|recommendation \d+|strong for|weak for|"
    r"strong against|weak against|first[- ]line|conditional|insufficient evidence|"
    r"no recommendation|neither for nor against|offer)\b",
    re.IGNORECASE,
)

RECOMMENDATION_QUERY_RE = re.compile(
    r"\b(recommend\w*|should|first[- ]line|indicated|guideline|advise|suggest\w*|"
    r"is it (?:ok|okay|safe)|can i (?:take|use)|worth)\b",
    re.IGNORECASE,
)

DOSE_QUERY_RE = re.compile(r"\b(dose|dosing|dosage|mg|milligram\w*|how much)\b", re.IGNORECASE)
DOSE_SENTENCE_RE = re.compile(r"\b\d+(?:\.\d+)?\s*(?:mg|milligrams?)\b", re.IGNORECASE)


def sentence_score(sentence: str, terms: List[str], question: str) -> float:
    """Weighted (IDF) share of the question's distinctive terms the sentence covers."""
    if not terms:
        return 0.0
    sent_tokens = set(tokenize(sentence))
    total = sum(idf(t) for t in terms)
    if total <= 0:
        return 0.0
    hit = sum(idf(t) for t in terms if t in sent_tokens)
    score = hit / total

    if RECOMMENDATION_QUERY_RE.search(question) and RECOMMENDATION_RE.search(sentence):
        score += 0.18
    if re.search(r"\bwe (?:suggest|recommend)\b", sentence, re.IGNORECASE):
        score += 0.10
    # Enumerations ("• A • B • C") are sidebar/table dumps, not an answer sentence.
    bullets = sentence.count("•")
    if bullets >= 2:
        score -= 0.10 + 0.03 * min(bullets, 6)
    if TABLE_JUNK_RE.search(sentence):
        score -= 0.08
    if DOSE_QUERY_RE.search(question) and DOSE_SENTENCE_RE.search(sentence):
        score += 0.12
    # Prefer sentences that carry a verdict over ones that only name the topic.
    if re.search(r"\b(not recommended|suggest against|against|no recommendation)\b", sentence, re.IGNORECASE):
        if re.search(r"\b(not|no|never)\b", question, re.IGNORECASE) or "recommend" in question.lower():
            score += 0.05
    words = len(sentence.split())
    if words < 6:
        score -= 0.10
    elif words > 70:
        score -= 0.05
    return max(score, 0.0)


def best_sentence(chunk_text: str, terms: List[str], question: str) -> Tuple[str, float]:
    best, best_score = "", 0.0
    for sentence in split_sentences(chunk_text):
        if is_noise(sentence):
            continue
        score = sentence_score(sentence, terms, question)
        if score > best_score:
            best, best_score = sentence, score
    return best, best_score


def rank_sentences(chunks: List[Dict[str, Any]], terms: List[str], question: str,
                   max_per_chunk: int = 2) -> List[Dict[str, Any]]:
    """Best sentences across the retrieved chunks, each tied to the chunk it came from."""
    picked: List[Dict[str, Any]] = []
    for chunk in chunks:
        scored = []
        for sentence in split_sentences(chunk.get("text", "")):
            if is_noise(sentence):
                continue
            scored.append((sentence_score(sentence, terms, question), sentence))
        scored.sort(key=lambda pair: pair[0], reverse=True)
        for score, sentence in scored[:max_per_chunk]:
            picked.append({
                "sentence": sentence,
                "score": score,
                "source": chunk.get("source", ""),
                "section": chunk.get("section", ""),
                "page": chunk.get("page", "?"),
                "chunk_id": chunk.get("chunk_id", ""),
                "claim_type": chunk.get("claim_type", ""),
                "recommendation_strength": chunk.get("recommendation_strength"),
            })
    picked.sort(key=lambda item: item["score"], reverse=True)
    return picked


# -----------------------------------------------------------------------------
# Coverage, sufficiency and confidence
# -----------------------------------------------------------------------------
def coverage(terms: List[str], chunks: List[Dict[str, Any]]) -> float:
    """IDF-weighted share of the question's distinctive terms present in the evidence."""
    if not terms or not chunks:
        return 0.0
    blob = set()
    for chunk in chunks:
        blob.update(tokenize(chunk.get("text", "")))
    total = sum(idf(t) for t in terms)
    if total <= 0:
        return 0.0
    return sum(idf(t) for t in terms if t in blob) / total


def missing_terms(terms: List[str], chunks: List[Dict[str, Any]]) -> List[str]:
    blob = set()
    for chunk in chunks:
        blob.update(tokenize(chunk.get("text", "")))
    return [t for t in terms if t not in blob]


def best_dense(chunks: List[Dict[str, Any]]) -> float:
    return max((float(c.get("dense_score") or 0.0) for c in chunks), default=0.0)


def assess(question: str, terms: List[str], chunks: List[Dict[str, Any]],
           top_sentences: List[Dict[str, Any]]) -> Dict[str, Any]:
    """Decide whether the retrieved evidence can answer, and how confidently."""
    cov = coverage(terms, chunks)
    missing = missing_terms(terms, chunks)
    sentence = top_sentences[0]["score"] if top_sentences else 0.0
    dense = best_dense(chunks)
    supporting = [s for s in top_sentences if s["score"] >= max(0.45, sentence * 0.7)]

    absent = never_mentioned(terms)
    absent_weight = absent_share(terms)

    if not chunks:
        level, label = "INSUFFICIENT", "no passage was retrieved"
    elif absent and absent_weight >= 0.25:
        level, label = "INSUFFICIENT", f"the corpus never mentions {'/'.join(absent[:3])}"
    elif cov < 0.34 or sentence < 0.42:
        level, label = "INSUFFICIENT", "the retrieved passages do not cover the question"
    elif cov >= 0.80 and sentence >= 0.55 and dense >= 0.70:
        level, label = "HIGH", "a retrieved passage answers the question directly"
    elif cov >= 0.55 and sentence >= 0.40:
        level, label = "MEDIUM", "the passages answer part of the question"
    else:
        level, label = "LOW", "the passages are related but only partly answer the question"

    return {
        "level": level,
        "label": label,
        "coverage": round(cov, 3),
        "best_sentence_score": round(sentence, 3),
        "best_dense_score": round(dense, 3),
        "supporting_sentences": len(supporting),
        "missing_terms": missing,
        "absent_terms": absent,
        "absent_share": round(absent_weight, 3),
        "terms": terms,
    }


# -----------------------------------------------------------------------------
# Answer composition
# -----------------------------------------------------------------------------
AR_LABELS = {
    "answer": "الإجابة من المقاطع المسترجعة",
    "sources": "المصادر",
    "confidence": "درجة الثقة",
    "insufficient_title": "لا يوجد مقطع في الدلائل يجيب على السؤال",
    "insufficient_body": "لم أجد في الدلائل الخمسة المفهرسة (٦٣١ مقطع) ما يجيب على هذا السؤال، فمش هخترع إجابة.",
    "missing": "الكلمات اللي مش موجودة في الدلائل",
    "disclaimer": "إخلاء المسؤولية",
    "disclaimer_body": "النص الإنجليزي فوق هو صياغة الدليل نفسه. الإجابة دي دعم قرار مستند للدلائل ومش بديل عن الطبيب.",
    "verbatim": "النص الأصلي من الدليل:",
}

EN_LABELS = {
    "answer": "Answer from the retrieved passages",
    "sources": "Where this comes from",
    "confidence": "Confidence",
    "insufficient_title": "No guideline passage answers this",
    "insufficient_body": "None of the five indexed guidelines (631 passages) covers this question, so there is no answer to give.",
    "missing": "Terms the corpus never mentions",
    "disclaimer": "Disclaimer",
    "disclaimer_body": "Quoted text above is the guideline's own wording. This is decision support, not medical advice.",
    "verbatim": "Original guideline wording:",
}

CONFIDENCE_WORDS = {
    "HIGH": ("High", "عالية"),
    "MEDIUM": ("Moderate", "متوسطة"),
    "LOW": ("Low", "منخفضة"),
    "INSUFFICIENT": ("Insufficient evidence", "أدلة غير كافية"),
}


def _quote(sentence: str, page: Any) -> str:
    trimmed = sentence.strip()
    if not trimmed.endswith((".", "!", "?")):
        trimmed += "."
    return f'"{trimmed}" [Page {page}]'


def compose_answer(question: str, chunks: List[Dict[str, Any]], assessment: Dict[str, Any],
                   top_sentences: List[Dict[str, Any]], is_ar: bool = False) -> str:
    labels = AR_LABELS if is_ar else EN_LABELS
    level = assessment["level"]
    conf_word = CONFIDENCE_WORDS[level][1 if is_ar else 0]

    if level == "INSUFFICIENT":
        missing = assessment.get("missing_terms") or []
        lines = [f"**{labels['insufficient_title']}**", ""]
        if is_ar:
            lines.append(labels["insufficient_body"])
        else:
            lines.append(labels["insufficient_body"])
        if missing:
            lines.append("")
            lines.append(f"**{labels['missing']}:** " + ", ".join(f"`{t}`" for t in missing[:6]))
        lines += ["", f"**{labels['confidence']}:** {conf_word}"]
        return "\n".join(lines)

    # Quote the strongest sentences, at most one per chunk and only from chunks whose
    # best sentence is close to the best one overall.
    threshold = max(0.45, top_sentences[0]["score"] * 0.75) if top_sentences else 0.0
    quotes, seen_chunks, seen_text = [], set(), set()
    for item in top_sentences:
        normalized = re.sub(r"\W+", " ", item["sentence"].lower()).strip()
        if item["score"] < threshold or item["chunk_id"] in seen_chunks or normalized in seen_text:
            continue
        seen_chunks.add(item["chunk_id"])
        seen_text.add(normalized)
        quotes.append(item)
        if len(quotes) >= 3:
            break

    lines = [f"**{labels['answer']}**", ""]
    if is_ar:
        lines.append(labels["verbatim"])
        lines.append("")
    for item in quotes:
        lines.append("- " + _quote(trim_quote(item["sentence"]), item["page"]))

    lines += ["", f"**{labels['sources']}**", ""]
    cited, seen = [], set()
    ordered = sorted(quotes, key=lambda it: (str(it["source"]), str(it["page"])))
    for item in ordered:
        key = (item["source"], item["page"])
        if key in seen:
            continue
        seen.add(key)
        cited.append(item)
        section = (item.get("section") or "").strip()
        if is_ar:
            lines.append(f"- **{item['source']}** | القسم: {section} | الصفحة {item['page']}")
        else:
            lines.append(f"- **{item['source']}** | {section} | Page {item['page']}")

    lines += ["", f"**{labels['confidence']}:** {conf_word}"]
    detail = assessment["label"]
    if is_ar:
        lines.append(f"تغطية السؤال في المقاطع المسترجعة: {assessment['coverage']:.0%}.")
    else:
        lines.append(f"{detail.capitalize()}; question coverage across the retrieved passages: {assessment['coverage']:.0%}.")
    lines += ["", f"**{labels['disclaimer']}:** {labels['disclaimer_body']}"]
    return "\n".join(lines)


# -----------------------------------------------------------------------------
# Safety and scope patterns
# -----------------------------------------------------------------------------
CRISIS_PATTERNS = [
    r"\bsuicid\w*",
    r"\bkill(?:ing|ed|s)?\s+(?:my|him|her|them)sel(?:f|ves)\b",
    r"\bend(?:ing)?\s+(?:my|his|her|their)\s+(?:own\s+)?life\b",
    r"\btak(?:e|ing|es)\s+(?:my|his|her|their)\s+(?:own\s+)?life\b",
    r"\bself[-\s]?harm\w*",
    r"\bhurt(?:ing|s)?\s+myself\b",
    r"\bcut(?:ting)?\s+myself\b",
    r"\bwant(?:ing|ed)?\s+to\s+die\b",
    r"\bwanna\s+die\b",
    r"\bbetter\s+off\s+dead\b",
    r"\bdon'?t\s+want\s+to\s+(?:live|be\s+alive|wake\s+up)\b",
    r"\bno\s+reason\s+to\s+(?:live|go\s+on)\b",
    r"\boverdos(?:e|ed|ing)\b",
    r"انتحار",
    r"(?:أنهي|انهي|أنهى|اقتل|أقتل)\s+حياتي",
    r"(?:اقتل|أقتل|أأذي|أؤذي|أذي)\s+نفسي",
    r"(?:عايز|عاوز|نفسي)\s+(?:أموت|اموت)",
    r"مش\s+(?:عايز|عاوز)\s+(?:أعيش|اعيش)",
    r"إيذاء\s+النفس|ايذاء\s+النفس",
]

EMERGENCY_PATTERNS = [
    r"\bchest\s+pain\b", r"\bcan'?t\s+breathe\b", r"\bnot\s+breathing\b",
    r"\bheart\s+attack\b", r"\bstroke\b", r"\bseizure\b", r"\banaphyla\w*",
    r"\bunconscious\b", r"\bbleeding\s+(?:badly|heavily)\b",
    r"ألم\s+في\s+الصدر", r"الم\s+في\s+الصدر", r"(?:مش|لا)\s+(?:قادر|أقدر)\s+أتنفس",
    r"جلطة", r"نزيف",
]

CAUTION_PATTERNS = [
    r"\bmy\s+dose\b", r"\bshould\s+i\s+(?:stop|take|start)\b", r"\bprescribe\s+me\b",
    r"\bmy\s+symptoms\b", r"\bfor\s+my\s+(?:child|son|daughter|mother|father|wife|husband)\b",
    r"جرعتي", r"هل\s+(?:أوقف|اوقف)", r"اكتب\s+لي\s+وصفة", r"أعراضي|اعراضي",
]

_CRISIS_RE = re.compile("|".join(f"(?:{p})" for p in CRISIS_PATTERNS), re.IGNORECASE)
_EMERGENCY_RE = re.compile("|".join(f"(?:{p})" for p in EMERGENCY_PATTERNS), re.IGNORECASE)
_CAUTION_RE = re.compile("|".join(f"(?:{p})" for p in CAUTION_PATTERNS), re.IGNORECASE)


def is_crisis(text: str) -> bool:
    return bool(_CRISIS_RE.search(str(text or "")))


def is_emergency(text: str) -> bool:
    return bool(_EMERGENCY_RE.search(str(text or "")))


def needs_caution(text: str) -> bool:
    return bool(_CAUTION_RE.search(str(text or "")))


# Domain gate. Short acronyms are matched as whole words ("tib" must not match
# "antibiotic", "nap" must not match "naproxen"); longer clinical words match their
# inflections ("sleep" -> sleeping, "hypnotic" -> hypnotics).
SHORT_SCOPE_TERMS = [
    "cbt", "cbt-i", "bbti", "waso", "sol", "osa", "tib", "tst", "isi", "dsm", "dsm-5",
    "icsd", "icsd-3", "rem", "hrv", "spo2", "nap", "naps", "z-drug", "aasm", "va/dod",
    "ble", "hr",
]

LONG_SCOPE_TERMS = [
    "sleep", "insomnia", "melatonin", "trazodone", "doxepin", "zolpidem", "ramelteon",
    "suvorexant", "lemborexant", "daridorexant", "hypnotic", "benzodiazepine",
    "circadian", "parasomnia", "apnea", "snoring", "narcolepsy", "restless", "nightmare",
    "wakefulness", "hyperarousal", "watch", "smartwatch", "wearable", "telemetry",
    "biometric", "tracker", "sleepiness", "drowsiness", "somnolence", "benzodiazepine",
    "stimulus", "restriction", "relaxation", "hygiene", "chronotherapy", "actigraphy",
    "polysomnography", "cpap", "comisa", "dyssomnia", "hypersomnia", "bruxism",
]

ARABIC_SCOPE_TERMS = [
    "نوم", "النوم", "أرق", "الارق", "الأرق", "سلوكي", "معرفي", "تقييد", "مثيرات",
    "استرخاء", "نظافة النوم", "عادات النوم", "ميلاتونين", "ترازودون", "سوفوريكسانت",
    "زولبيديم", "دوكسيبين", "منوم", "منومات", "انقطاع التنفس", "اختناق النوم", "شخير",
    "كوميسا", "ساعة", "الساعة", "بيانات الساعة", "كفاءة النوم", "ساعات النوم",
    "استيقاظ", "تتبع النوم", "تحليل النوم", "مدة النوم", "مخطط النوم",
    "مش عارف انام", "مش عارف أنام", "مش بيجيلي نوم", "نومي متقطع", "بصحى كتير",
    "بقوم مفزوع", "نفسي بيكتم", "صدري كابس", "دماغي شغالة", "برشام منوم",
]


def _term_pattern(term: str) -> str:
    if term in SHORT_SCOPE_TERMS:
        return rf"(?<![\w-]){re.escape(term)}(?![\w-])"
    if term in ARABIC_SCOPE_TERMS:
        # Arabic terms are matched as substrings: prefixes/suffixes are normal in Arabic.
        return re.escape(term)
    return rf"(?<![\w-]){re.escape(term)}\w*"


_SCOPE_RE = re.compile(
    "|".join(_term_pattern(t) for t in SHORT_SCOPE_TERMS + LONG_SCOPE_TERMS + ARABIC_SCOPE_TERMS),
    re.IGNORECASE,
)


def in_scope(text: str) -> bool:
    return bool(_SCOPE_RE.search(str(text or "")))
