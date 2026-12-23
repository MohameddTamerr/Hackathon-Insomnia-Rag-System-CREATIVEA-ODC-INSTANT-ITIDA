# 🧠 Somnus — Clinical-Grade Insomnia CDS & Voice-Guided CBT-I System

<div align="center">

<img src="assets/branding/somnus-mark.svg" alt="Somnus mark" width="96">

### **Empowering Clinicians & Insomnia Sufferers with Evidence-Grounded AI Support**
*Grounded in AASM, VA/DoD 2025, and NICE Clinical Practice Guidelines. Every quoted claim carries the guideline, section and page it came from, and on the shipped index 20 evaluation questions score Recall@3 70.00%, Recall@5 80.00% and MRR@10 0.7352 ([benchmark](#-clinical-benchmark-evaluation)).*

[![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Gemini](https://img.shields.io/badge/LLM-Gemini%202.5%20Pro-4285F4?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![BGE-small](https://img.shields.io/badge/Embeddings-BAAI%2Fbge--small--en--v1.5-blueviolet?style=for-the-badge)](https://huggingface.co/BAAI/bge-small-en-v1.5)
[![FAISS](https://img.shields.io/badge/Vector%20Store-FAISS%20Dense-FF6F00?style=for-the-badge)](https://github.com/facebookresearch/faiss)
[![Supabase](https://img.shields.io/badge/Database-Supabase%20Postgres-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com/)

[Explore Demo](#-quick-start) • [Clinical Problem](#-the-problem--clinical-burden) • [System Architecture](#-system-architecture) • [Benchmarks](#-clinical-benchmark-evaluation) • [Deployment](#-production-deployment)

</div>

---

## 📸 Screenshots

![Somnus dashboard](docs/redesign/somnus-redesign-dashboard-1440.png)

*Dashboard: a cited clinical answer with the evidence panel showing three grounded guideline passages.*

![Somnus Live voice assistant](docs/redesign/somnus-redesign-livevoice-1440.png)

*Live Voice: the listening dial, suggested questions and an Arabic toggle.*

![Somnus login](docs/redesign/somnus-redesign-login-1440.png)

*Login: the clinical workspace sign-in card.*

<img src="docs/redesign/somnus-redesign-dashboard-390.png" width="390" alt="Somnus dashboard at 390px">

*The same dashboard at 390px wide, with no horizontal overflow.*

## 📖 The Problem & Clinical Story

### 🌌 The Silent Pandemic of Chronic Insomnia
Chronic insomnia disorder affects over **30% of the global adult population**, severely escalating risks of major depressive disorders, cardiovascular disease, hypertension, and metabolic dysfunction. 

Despite published consensus from the **American Academy of Sleep Medicine (AASM)** and the **VA/DoD Clinical Guidelines** recommending **Cognitive Behavioral Therapy for Insomnia (CBT-I)** as the mandatory first-line therapy:
1. **Severe Clinician Shortage**: There are fewer than 1 certified behavioral sleep specialist for every 45,000 insomnia patients worldwide.
2. **Dangerous Pharmacotherapy Over-Reliance**: General practitioners, pressed for time, frequently prescribe addictive sedative-hypnotics and off-label polypharmacy.
3. **The Hallucination Danger of Generic AI**: Standard LLMs often invent citations, recommend ungrounded sedative dosages, and lack bedside patient-clinician communication capabilities.

---

## 💡 The Somnus Solution

**Somnus** is a hybrid clinical decision support (CDS) system and live voice assistant that bridges the gap between complex 200+ page medical guidelines and real-time bedside decisions.

```
       [ Patient / Clinician Query ]
                    │
                    ▼
     [ Hybrid Search: Dense BGE-small + BM25 Lexical ]
                    │
                    ▼
     [ Reciprocal Rank Fusion (RRF k=60) ]
                    │
                    ▼
     [ Sentence-Level Evidence Reranking (Top-K) ]
                    │
                    ▼
     [ Extractive Answer: the retrieved sentences, quoted with their page ]
                    │
                    ▼
    ┌──────────────────────────────────────────────┐
    │  • Structured Clinical Gemini-Style Markdown │
    │  • Interactive Slide-Over Evidence Inspector │
    │  • Real-Time Natural Voice Synthesis (TTS)  │
    │  • Zero-Emoji Medical Grade Formats          │
    └──────────────────────────────────────────────┘
```

---

## 🌟 Key Highlights & Innovations

### 1. 🎙️ Live Voice Interaction (ChatGPT / Gemini Live Aesthetic)
- **Natural Conversational Voice**: Real-time bi-directional voice consultation powered by browser-level high-grade speech synthesis with zero robotic cadence.
- **Dynamic Waveform Visualizer & Liquid Glowing Orb**: Fluid multi-layer animations that respond instantly to speaking, thinking, and listening states.
- **33 ms median answer latency on CPU**: measured end-to-end on `/api/chat` with no LLM key configured, on a single 1-vCPU AMD EPYC core: median 33 ms across the 13 evaluation questions that run retrieval (range 26-38 ms), while the crisis and off-topic guards return in 1-2 ms. The figure times the app's own retrieval and answer assembly, not LLM generation. Answer streaming, interruptible playback and question chips stay instant.

### 2. 📑 Grounded Hybrid RAG with a Citation on Every Quoted Claim
- **Page-Preserving PDF Parsing**: Preserves exact document names, sections, and page numbers across all authoritative medical guidelines.
- **Dense + Sparse RRF Retrieval**: Combines semantic embeddings (`BAAI/bge-small-en-v1.5`, 384-dim on CPU; `BAAI/bge-m3` only when a CUDA GPU is present) with lexical token matching (`BM25Okapi`).
- **Sentence-Level Evidence Reranking**: Each of the ten fused candidates is split into sentences and scored by how much of the question it covers (IDF-weighted, with a bonus for recommendation statements). The best sentence becomes the quoted answer, so the passage that states the recommendation outranks the one that merely mentions the topic.
- **Answers are quotes, not templates**: with no `GEMINI_API_KEY` the answer is the guideline's own sentence plus its document, section and page. When the retrieved passages do not cover the question, the system says so and lists the terms the corpus never mentions instead of answering.
- **Interactive Source Inspector**: Clicking any citation pill immediately highlights the exact passage, document page, and relevance score in the slide-over inspector.

### 3. 🌙 Clinical Modules & Patient Telemetry
- **SmartWatch Wearable Telemetry**: Ingests Apple Watch, Oura Ring, Garmin, and Fitbit JSON biometric streams (TST, Sleep Latency, REM%, Deep Sleep%, Sleep Efficiency).
- **Interactive CBT-I Protocol Builder**: Generates tailored sleep restriction and stimulus control schedules based on patient diaries.
- **Emergency Safety Protocols**: Real-time triage detection for high-risk signs (sleep apnea desaturations, parasomnias, acute crises).
- **Session Export**: One-click PDF/JSON export for Electronic Health Record (EHR) integration.

### 4. 🎨 State-of-the-Art Responsive UI
- **Zero-Flash Dark & Light Theme**: Custom anti-FOUC hydration script for instantaneous aesthetic rendering.
- **Universal Device Compatibility**: Custom slide-out drawers, responsive touch targets, and fluid grid layouts on mobile phones, tablets, and desktop workstations.
- **Zero-Emoji Medical Standard**: Strict clinical formatting with bold headers and Grade A consensus metrics.

---

## 🔬 Clinical Benchmark Evaluation

Retrieval is measured with `tests/bench.py`, which runs against the index this repository ships
(631 chunks, 5 guidelines). Every item is a question a clinician or patient would ask plus a marker
string taken from the guideline's own wording; an item counts as a hit only when the retrieved
passage actually contains that wording. Run it with `python3 tests/bench.py`.

**20 questions, CPU, `BAAI/bge-small-en-v1.5`, top-10 retrieval:**

| Architecture | Retrieval Type | Recall@3 | Recall@5 | MRR@10 |
| :--- | :--- | :--- | :--- | :--- |
| Arch K | Lexical BM25 only | 65.00% | 80.00% | 0.6008 |
| Arch A | Dense FAISS (bge-small) | 55.00% | 65.00% | 0.5417 |
| Arch B | Hybrid RRF (Dense + BM25, k=60) | 75.00% | 75.00% | 0.6610 |
| Somnus | Hybrid RRF + sentence-level rerank | 70.00% | 80.00% | 0.7352 |

The reranker trades one item of Recall@3 for a better MRR and Recall@5: it puts the passage that
states the recommendation first more often, which is what the quoted answer needs.

Earlier revisions of this README reported a 35-question table with 97.14% Recall@3 for a
"BGE cross-encoder" architecture. That number is not reproducible from this repository: the code
has no cross-encoder, and on a CPU box the dense index is 384-dim, which is `bge-small`, not
`bge-m3`. The table above is what this code measures.

---

## 🏗️ Architecture & Tech Stack

```mermaid
graph TD
    User([Clinician / Patient]) <--> Frontend[Next.js 14 Responsive UI / TailwindCSS]
    Frontend <--> LiveVoice[Live Voice & Audio Synthesizer Engine]
    Frontend <--> Supabase[(Supabase Cloud DB & Auth)]
    Frontend <--> Backend[FastAPI Microservice]
    
    subgraph "Clinical CDS Retrieval Engine"
        Backend --> Preprocessor[Page-Preserving Document Chunking]
        Backend --> Dense[Dense Embeddings / FAISS]
        Backend --> Sparse[BM25 Lexical Index]
        Dense & Sparse --> RRF[Reciprocal Rank Fusion k=60]
        RRF --> Reranker[Sentence-Level Evidence Reranker]
        Reranker --> LLM[Extractive Answer / Gemini 2.5 Flash when a key is set]
    end
    
    LLM --> VerifiedAnswer[Verified Structured Output with Citations]
```

### 💻 Technology Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, TailwindCSS, Lucide Icons.
- **Speech Engine**: Web Speech API (`SpeechRecognition`, `SpeechSynthesis`), dynamic voice matching.
- **Backend**: Python 3.10+, FastAPI, Uvicorn, PyTorch, FAISS, Rank-BM25, PyPDF.
- **Embeddings**: `BAAI/bge-small-en-v1.5` (384-dim, CPU) or `BAAI/bge-m3` when CUDA is available.
- **Reranking**: in-process sentence-level reranker (`backend/grounding.py`), no separate model.
- **Database & Storage**: Supabase PostgreSQL, LocalStorage unified multi-tenant fallback.

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js 18+ & npm
- Python 3.10+ & pip

### 1. Clone Repository
```bash
git clone https://github.com/MohameddTamerr/Hackathon-Insomnia-Rag-System-CREATIVEA-ODC-INSTANT-ITIDA.git
cd Hackathon-Insomnia-Rag-System-CREATIVEA-ODC-INSTANT-ITIDA
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
API endpoints will be active at `http://127.0.0.1:8000`.

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🌐 Production Deployment

### Deploy Frontend to Vercel
1. Import the repository into [Vercel](https://vercel.com).
2. Set Root Directory to `frontend`.
3. Add Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_API_URL` (URL of your deployed backend)

### Deploy Backend to Render / Railway
1. Create a Web Service with Python 3.10 runtime.
2. Build Command: `pip install -r backend/requirements.txt`
3. Start Command: `python -m uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
4. Set Environment Variable: `GEMINI_API_KEY`

---

## 👥 Contributors & Acknowledgements

Developed with passion for the **ODC - INSTANT - ITIDA Hackathon**. Grounded on research from the **American Academy of Sleep Medicine (AASM)** and **Veterans Affairs / Department of Defense (VA/DoD)**.

---

<div align="center">
<b>Somnus Clinical Decision Support System © 2026</b>
</div>
