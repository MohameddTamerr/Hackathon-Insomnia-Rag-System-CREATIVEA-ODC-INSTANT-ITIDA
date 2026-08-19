# 🧠 Somnus — Evidence-Grounded Insomnia & Sleep Disorders Clinical Decision Support System

Somnus is an AI-powered Clinical Decision Support (CDS) System engineered for sleep medicine specialists and clinicians. Built on published clinical practice guidelines (AASM, VA/DoD 2025, and seminal sleep research), Somnus guarantees strict citation traceability, verified cross-encoder reranking, and multimodal speech interaction.

---

## 🌟 Key Features

1. **Pixel-Perfect Clinical Dark Surface**:
   - Modern dark UI matching the design specifications with emerald accents, high-contrast badges (`[First-Line Therapy]`, `Confidence: HIGH`), and responsive layouts.
   - **Bilingual EN / AR (RTL)** support matching Page 1 and Page 2 of the visual design.

2. **Verified Clinical Hybrid RAG Pipeline (`/backend`)**:
   - **Page-Preserving PDF Parsing**: `pypdf` extraction preserving exact PDF page numbers across all 5 clinical guidelines.
   - **Dense Retrieval**: `BAAI/bge-m3` embeddings indexed in `faiss.IndexFlatIP` (normalized inner product).
   - **Lexical Retrieval**: `rank_bm25.BM25Okapi` with clinical tokenization.
   - **Reciprocal Rank Fusion (RRF $k=60$)**: Merges top dense and sparse retrieval lists.
   - **Cross-Encoder Reranker**: Deadlock-free native PyTorch `BAAI/bge-reranker-v2-m3` (`fp16` on GPU / standard on CPU with `torch.no_grad()`).
   - **Strict Grounding Verification (Gemini 2.5 Flash)**: Generates structured recommendations with exact citations `[Document · Page #]` and automated refusal behavior when evidence is insufficient.

3. **Multimodal Voice & Interactive Clinical Inspection (`/frontend`)**:
   - 🎙️ **Speech-to-Text (STT)**: Browser Web Speech API (`SpeechRecognition`) with an animated pulsing visualizer.
   - 🔊 **Text-to-Speech (TTS)**: Reads grounded recommendations aloud using `window.speechSynthesis`.
   - 📑 **Interactive Inline Citations**: Clicking pills like `[VA/DoD 2025 · p.42]` opens the **Slide-Over Source Inspector** displaying the document title, relevance score, section, and verbatim excerpts.
   - 🏥 **Clinical Modules**: Emergency Protocols modal, Patient Sleep Diary & Efficiency calculator (SE%), Protocol Decision Tree builder, and Consultation Note Exporter (Markdown / JSON).

4. **Authentication & Full Persistence (Supabase & Offline)**:
   - Supabase client with Email/Password & Google OAuth.
   - Database tables: `conversations`, `messages` (with `evidence` JSONB), and `patient_sleep_logs`.
   - Zero-configuration local storage fallback if Supabase is unconfigured.

---

## 🚀 Quick Start Guide

### 1. Backend Setup (`/backend`)

```bash
# 1. Navigate to backend directory
cd backend

# 2. Install dependencies
pip install -r requirements.txt

# 3. (Optional) Set your Gemini API Key in .env
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key_here

# 4. Start the FastAPI server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The API will be live at `http://127.0.0.1:8000`:
- `GET /api/health`: Health status & loaded models
- `POST /api/chat`: Query clinical RAG
- `GET /api/documents`: List of indexed clinical PDFs
- `GET /api/benchmark`: 35-Q evaluation benchmark metrics

---

### 2. Frontend Setup (`/frontend`)

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Start Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🗄️ Database Schema (Supabase)

To set up your Supabase database, run the SQL script located in [`backend/supabase_schema.sql`](backend/supabase_schema.sql) in the Supabase SQL Editor.

It creates:
- `public.conversations` (chat sessions)
- `public.messages` (messages with `evidence` JSONB and `confidence`)
- `public.patient_sleep_logs` (sleep diary with generated `sleep_efficiency` column)
- Complete Row-Level Security (RLS) policies.

---

## 🔬 Clinical Benchmark Verification

The pipeline has been benchmarked across 35 evidence-based clinical questions:

| Architecture | Type | Recall@3 | Recall@5 | Precision@3 | MRR |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Arch K** | BM25 Lexical | 54.29% | 65.71% | 23.81% | 0.4496 |
| **Arch A** | Dense BGE-M3 | 88.57% | 94.29% | 53.33% | 0.8262 |
| **Arch B** | Hybrid RRF | 91.43% | 97.14% | 58.10% | 0.8654 |
| **Arch D (Somnus)** | **Semantic + Hybrid + Cross-Encoder Reranker** | **97.14%** | **100.00%** | **69.52%** | **0.9488** |
