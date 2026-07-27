# 🌾 Sarthak AI: Government Scheme Eligibility Copilot for Indian Farmers

Sarthak AI is a multi-agent AI system that helps Indian farmers discover government scheme eligibility through natural language — in Hindi or English, voice or text. Powered by a 7-node LangGraph pipeline with LLM-driven profile extraction, semantic scheme retrieval, and deterministic rule-based eligibility verification across **44 government schemes**.

---

## 🔑 Key Features

- **Natural Language Profiling** — LLM extraction agent parses farmer queries into structured profiles, handling regional slang, unit conversions (bigha→acres, lakhs→numbers), and colloquial terms.

- **Deterministic Eligibility Engine** — Rule-based verification across 9 dimensions (state, land, income, age, caste, gender, crop, ownership, tax) — zero LLM hallucination in eligibility decisions.

- **Semantic Scheme Retrieval** — ChromaDB vector store with sentence-transformer embeddings for intelligent scheme matching.

- **Document Intelligence** — Automatic detection of missing documents with step-by-step guidance, fees, timelines, and helplines for 37 document types.

- **Offline Center Locator (Map Integration)** — Leverages browser geolocation to find the nearest physical application centers (Tehsils, CSC Centres, Banks, Post Offices, Agriculture Offices, Gram Panchayats) using the OpenStreetMap (OSM) Overpass API with automatic mirror failovers. Fetches road route geometries, driving distances, and travel times from the Open Source Routing Machine (OSRM) to show farmers exactly where to go to apply or get missing documents.

- **Voice-First Interface** — Web Speech API with real-time waveform visualization, supporting Hindi and English.

- **Bilingual Pipeline** — End-to-end Hindi ↔ English translation with automatic language detection.

- **Zero Data Persistence** — No personal data stored. No login, no profile database, no cookies.

---

## ⚙️ Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 · Vite · TypeScript · TailwindCSS 4 · Zustand |
| **Backend** | Python 3.11+ · FastAPI · Uvicorn |
| **AI Orchestration** | LangGraph (StateGraph) |
| **LLM** | Groq (LLaMA 3.3 70B Versatile) |
| **Vector DB** | ChromaDB (Persistent) |
| **Translation** | deep-translator · langdetect |
| **Maps & Routing** | Leaflet · React-Leaflet · OpenStreetMap (Overpass API) · OSRM (Routing API) |
| **Voice** | Web Speech API |

---

## 📁 Project Structure

```
├── backend/
│   ├── main.py                  # FastAPI server — 3 endpoints, CORS, rate limiting
│   ├── graph.py                 # LangGraph pipeline — 7 nodes, conditional edges
│   ├── state.py                 # Shared pipeline state schema
│   ├── config.py                # Environment config loader
│   ├── agents/
│   │   ├── profile_agent.py     # LLM-based farmer profile extraction
│   │   ├── scheme_retriever.py  # ChromaDB semantic search
│   │   ├── eligibility_agent.py # Rule-based eligibility — 9 criteria
│   │   ├── document_checker.py  # Owned vs required document comparison
│   │   ├── missing_doc_agent.py # Document guidance retrieval
│   │   └── response_agent.py    # LLM response generation
│   ├── data/
│   │   ├── schemes/             # Government schemes with eligibility rules
│   │   └── documents/           # Documents with application guidance
│   ├── utils/
│   │   ├── translator.py        # Hindi ↔ English translation
│   │   ├── retriever.py         # ChromaDB search with scoring
│   │   └── embedder.py          # One-time data embedding
│   └── vectorstore/             # ChromaDB persistent storage
│
├── frontend/
│   └── src/app/
│       ├── pages/
│       │   └── ChatPage.tsx     # Main AI chat interface
│       ├── components/
│       │   ├── InputArea.tsx    # Text + voice input with waveform
│       │   ├── MessageBubble.tsx # Result renderer
│       │   ├── SchemeCard.tsx   # Eligible scheme card
│       │   ├── GuidanceCard.tsx # Document guidance card
│       │   ├── MapComponent.tsx # Leaflet office map
│       │   └── LoadingBubble.tsx # Pipeline progress animation
│       ├── services/api.ts      # Typed API layer
│       └── store/useStore.ts    # Zustand global state
│
├── .env                         # Environment variables
├── requirements.txt             # Python dependencies
└── pyproject.toml               # Project metadata
```

---

## 🚀 Getting Started

### 1. Prerequisites

- Python 3.11+
- Node.js 18+ and pnpm
- Groq API Key ([console.groq.com](https://console.groq.com))

### 2. Installation

```bash
# Clone and set up environment
cp .env.example .env       # Add your GROQ_API_KEY

# Backend
pip install -r requirements.txt
cd backend
python utils/embedder.py   # First time only — embeds data into ChromaDB
uvicorn main:app --reload --port 8000

# Frontend
cd frontend
pnpm install
pnpm dev                   # Opens at http://localhost:5173
```

---

## 🧠 Pipeline Architecture

```
Farmer Query → Translation → Profile Agent (LLM) → Scheme Retriever (ChromaDB)
    → Eligibility Agent (Rule-Based) → Document Checker → Missing Doc Agent
    → Response Agent (LLM) → Translation → Result
```

| Node | Type | Purpose |
|------|------|---------|
| Translation | Deterministic | Language detection + Hindi ↔ English |
| Profile Agent | LLM | Extract structured farmer profile from natural language |
| Scheme Retriever | Vector Search | Semantic search across scheme database |
| Eligibility Agent | Rule-Based | 9-dimensional eligibility verification |
| Document Checker | Deterministic | Compare owned vs required documents |
| Missing Doc Agent | DB Lookup | Fetch guidance for missing documents |
| Response Agent | LLM | Generate farmer-friendly result summary |

---

## 📡 API Endpoints

| Method | Route | Purpose | Rate Limit |
|--------|-------|---------|------------|
| `POST` | `/query` | Main pipeline — farmer query → results | 10/min |
| `GET` | `/documents` | Full document guide with apply steps | 30/min |
| `GET` | `/health` | Server + dependency health check | — |

---

## 📄 License

Private project. All rights reserved.

---

<p align="center">
  <strong>Sarthak AI</strong> · Built for Indian Farmers · Powered by LangGraph + Groq
</p>
