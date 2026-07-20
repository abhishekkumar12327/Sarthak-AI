# 🌾 Farmer Copilot AI

> AI-powered government scheme eligibility assistant for Indian farmers.  
> Tell your story → get eligible schemes → apply instantly.

---

## What It Does

A farmer opens the app, ticks the documents they have, and asks a question like:

> *"I have 2 acre land in UP, OBC category, income 45000, I grow wheat"*

The system instantly shows:
- ✅ **Eligible Schemes** — with Apply Online links and offline office info
- ⚠️ **Missing Documents** — with step-by-step guidance to get each one (online or offline)
- ✅ **Documents Ready** — green ticks for docs the farmer already has

All eligibility is checked **programmatically** from a database — no AI guessing.  
**No personal data is ever stored** — the farmer provides their details (location, age, gender, land, income, caste, crop) fresh in every message. No login, no profile database, no data persisted.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 • Vite • TypeScript • TailwindCSS 4 • Zustand |
| **Backend** | Python 3.11+ • FastAPI • LangGraph |
| **AI/LLM** | Groq (LLaMA 3.3 70B) — profile extraction + response |
| **Vector DB** | ChromaDB — semantic scheme search |
| **Translation** | deep-translator + langdetect |
| **Maps** | Leaflet + React-Leaflet (offline office locations) |
| **Voice** | Web Speech API (Hindi + English) |

---

## Project Structure

```
├── backend/
│   ├── main.py                  # FastAPI server (3 endpoints)
│   ├── graph.py                 # LangGraph pipeline (7 nodes)
│   ├── state.py                 # Shared state schema
│   ├── config.py                # Groq API key loader
│   ├── agents/
│   │   ├── profile_agent.py     # Extracts farmer details via LLM
│   │   ├── scheme_retriever.py  # ChromaDB semantic search
│   │   ├── eligibility_agent.py # Programmatic eligibility check
│   │   ├── document_checker.py  # Compares owned vs required docs
│   │   ├── missing_doc_agent.py # Fetches doc guidance from DB
│   │   └── response_agent.py    # Generates final response
│   ├── data/
│   │   ├── schemes/schemes.json   # 30+ government schemes
│   │   └── documents/documents.json # 20 documents + apply steps
│   ├── utils/
│   │   ├── translator.py        # Hindi ↔ English
│   │   ├── retriever.py         # ChromaDB search + self-check
│   │   └── embedder.py          # Embed data into ChromaDB
│   └── vectorstore/             # ChromaDB persistent storage
│
├── frontend/
│   └── src/app/
│       ├── App.tsx              # Router (2 active pages)
│       ├── pages/
│       │   ├── ChatPage.tsx     # Main AI chat interface
│       │   └── DocumentsPage.tsx # Document guide browser
│       ├── components/
│       │   ├── Sidebar.tsx      # Nav + document checklist
│       │   ├── InputArea.tsx    # Text + voice input
│       │   ├── MessageBubble.tsx # 3-section result display
│       │   ├── SchemeCard.tsx   # Eligible scheme card
│       │   ├── GuidanceCard.tsx # Online/Offline doc guidance
│       │   ├── MapComponent.tsx # Leaflet office map
│       │   └── ...
│       ├── services/api.ts      # Backend API calls
│       └── utils/
│           ├── constants.ts     # Translations + document types
│           └── parseDocGuidance.ts # Parse doc guidance JSON
│
├── .env                         # GROQ_API_KEY
├── requirements.txt             # Python dependencies
└── PRD.md                       # Product Requirements Document
```

---

## Quick Start

### 1. Backend

```bash
# Install dependencies
pip install -r requirements.txt

# Embed data into ChromaDB (first time only)
cd backend
python utils/embedder.py

# Start server
uvicorn main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
pnpm install
pnpm dev
# Opens at http://localhost:5173
```

### 3. Environment

Create `.env` in project root:
```env
GROQ_API_KEY=gsk_your_key_here
```

---

## How the Pipeline Works

```
Farmer Message + Ticked Documents
        ↓
  1. Translation (Hindi → English)
        ↓
  2. Profile Agent (LLM extracts land, income, state, caste, crop)
        ↓
  3. Scheme Retriever (ChromaDB semantic search)
        ↓
  4. Eligibility Agent (Programmatic check — NO LLM)
        ↓
  5. Document Checker (owned docs vs required docs)
        ↓
  6. Missing Doc Agent (fetch guidance from DB)
        ↓
  7. Response Agent (LLM generates summary)
        ↓
  8. Response Translation (English → Hindi if needed)
        ↓
  Result sent to Frontend
```

---

## API Endpoints

| Method | Route | Purpose |
|--------|-------|---------|
| `POST` | `/query` | Main pipeline — farmer question → result |
| `GET` | `/documents` | All documents list for Document Guide page |
| `GET` | `/health` | Server health check |

---

## Database

**No external database.** Everything runs from two JSON files:

- **`schemes.json`** — 30+ government schemes with eligibility criteria, required documents, and apply links
- **`documents.json`** — 20 documents with step-by-step online/offline apply guidance, fees, time, and helpline numbers

---

## Features

- 🎯 **Instant Eligibility** — Programmatic check across 30+ schemes
- 📋 **Document Guidance** — Online/Offline steps for every document
- 🗺️ **Office Maps** — Leaflet map with GPS-based nearby offices
- 🎤 **Voice Input** — Speak in Hindi or English
- 🌐 **Bilingual** — Full Hindi + English support
- 📱 **Mobile-First** — Responsive design with floating sidebar
- 🔒 **Zero Data Storage** — No personal info stored, farmer provides details each time
- 📊 **Structured Logging** — JSON logs for production observability

---

## License

Private project. All rights reserved.
