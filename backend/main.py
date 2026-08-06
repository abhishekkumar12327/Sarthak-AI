import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, validator
from typing import List, Optional
from graph import app as graph
from data.loader import (
    SCHEMES_DB, DOCUMENTS_DB, SCHEME_NAMES, DOCUMENT_NAMES,
    get_scheme_by_name, get_document_by_name
)
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import json
import logging
import time

# Structured JSON logging setup
from pythonjsonlogger import json as jsonlogger

log_handler = logging.StreamHandler()
json_formatter = jsonlogger.JsonFormatter(
    fmt="%(asctime)s %(name)s %(levelname)s %(message)s",
    datefmt="%Y-%m-%dT%H:%M:%S"
)
log_handler.setFormatter(json_formatter)

# Configure root logger with JSON format
logging.basicConfig(
    level=logging.INFO,
    handlers=[log_handler]
)
logger = logging.getLogger("farmer_copilot")


# Rate limiter setup (10/min for queries, 30/min default)
def get_real_ip(request: Request) -> str:
    """Get real IP behind proxies like Render or AWS."""
    forwarded_for = request.headers.get("X-Forwarded-For", "")
    if forwarded_for:
        return forwarded_for.split(",")[0].strip()
    return get_remote_address(request)

limiter = Limiter(key_func=get_real_ip)


# Initialize FastAPI app

app = FastAPI(
    title="Farmer Copilot API",
    description="Multilingual Government Scheme Eligibility Copilot for Farmers",
    version="2.0.0"
)

# Add rate limiting exception handler
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS setup for frontend access
ALLOWED_ORIGINS = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# API request and response models
class QueryRequest(BaseModel):
    """Query input model. No personal data stored."""
    message: str
    language: str = "en"
    farmer_docs_available: List[str] = []

    @validator('message')
    def validate_message(cls, v):
        v = v.strip()
        if not v:
            raise ValueError('Message cannot be empty')
        if len(v) > 2000:
            raise ValueError('Message too long (max 2000 characters)')
        return v

    @validator('language')
    def validate_language(cls, v):
        if v not in ('en', 'hi', 'english', 'hindi'):
            raise ValueError('Language must be en or hi')
        return v


class SchemeInfo(BaseModel):
    name: str
    reason: str
    required_docs: List[str] = []
    missing_docs: List[str] = []
    apply_online: str = ""
    apply_offline: str = ""
    apply_steps: dict = {}


class QueryResponse(BaseModel):
    """
    Response model containing eligible schemes,
    document guidance, and the AI's message.
    """
    eligible_schemes: List[SchemeInfo] = []
    doc_guidance: dict = {}
    final_response: str = ""
    language: str = "en"


# Main AI pipeline endpoint
@app.post("/query")
@limiter.limit("10/minute")
async def query(body: QueryRequest, request: Request):
    """Process farmer query through the AI pipeline."""
    start_time = time.time()

    logger.info("Full pipeline started", extra={
        "message_preview": body.message[:60],
        "language": body.language,
        "docs_count": len(body.farmer_docs_available)
    })

    initial_state = {
        "user_input": body.message,
        "language": body.language,
        "translated_input": "",
        "farmer_profile": {},
        "eligible_schemes": [],
        "scheme_metadatas": [],
        "required_docs": [],
        "missing_docs": [],
        "doc_guidance": {},
        "farmer_location": None,
        "farmer_docs_available": body.farmer_docs_available,
        "final_response": "",
        "rejected_schemes": [],
        "needs_info_schemes": [],
        "missing_fields": [],
    }

    try:
        result = await graph.ainvoke(initial_state)
    except Exception as e:
        logger.error("LangGraph pipeline error", extra={
            "error": str(e),
            "message_preview": body.message[:60],
            "latency_ms": round((time.time() - start_time) * 1000)
        })
        raise HTTPException(
            status_code=500,
            detail=f"Error: {str(e)}"
        )

    # Get guidance for missing documents
    all_doc_guidance = {}

    unique_missing_docs = set()
    for scheme in result.get("eligible_schemes", []):
        unique_missing_docs.update(scheme.get("missing_docs", []))

    for missing_doc_name in unique_missing_docs:
        if missing_doc_name not in all_doc_guidance:
            doc = get_document_by_name(missing_doc_name)
            if doc:
                raw_text = json.dumps({
                    "document_name": doc["document_name"],
                    "apply_online": doc.get("apply_online", {}),
                    "apply_offline": doc.get("apply_offline", {}),
                    "helpline": doc.get("helpline", "")
                })
                all_doc_guidance[missing_doc_name] = {
                    "raw_info": raw_text,
                    "message": f"How to get {missing_doc_name}:",
                    "apply_online": doc.get("apply_online", {}),
                    "apply_offline": doc.get("apply_offline", {}),
                    "needed_for_schemes": doc.get("needed_for_schemes", []),
                    "helpline": doc.get("helpline", "")
                }

    latency_ms = round((time.time() - start_time) * 1000)
    eligible_count = len(result.get('eligible_schemes', []))

    logger.info("Pipeline complete", extra={
        "eligible_schemes": eligible_count,
        "missing_docs_with_guidance": len(all_doc_guidance),
        "latency_ms": latency_ms,
    })

    return QueryResponse(
        eligible_schemes=result.get("eligible_schemes", []),
        doc_guidance=all_doc_guidance,
        final_response=result.get("final_response", ""),
        language=result.get("language", "en"),
    )


# Endpoint for all available documents
@app.get("/documents")
@limiter.limit("30/minute")
def get_documents(request: Request):
    """Returns all document requirements and application steps."""
    return {
        "total_documents": len(DOCUMENTS_DB),
        "documents": [
            {
                "name": d["document_name"],
                "needed_for_schemes": d.get("needed_for_schemes", []),
                "apply_online": d.get("apply_online", {}),
                "apply_offline": d.get("apply_offline", {}),
                "helpline": d.get("helpline", "")
            }
            for d in DOCUMENTS_DB
        ]
    }


# API health check endpoint
@app.get("/health")
def health_check():
    """Check if data, ChromaDB, and Groq API are working."""
    health = {
        "status": "running",
        "message": "Farmer Copilot API is live",
        "schemes_loaded": len(SCHEMES_DB),
        "documents_loaded": len(DOCUMENTS_DB),
        "checks": {}
    }

    # Verify data files
    health["checks"]["data_files"] = {
        "status": "ok" if SCHEMES_DB and DOCUMENTS_DB else "error",
        "schemes": len(SCHEMES_DB),
        "documents": len(DOCUMENTS_DB)
    }

    # Verify ChromaDB access
    try:
        import chromadb
        client = chromadb.PersistentClient(path=os.path.join(os.path.dirname(os.path.abspath(__file__)), "vectorstore", "chroma-db"))
        collections = client.list_collections()
        health["checks"]["chromadb"] = {
            "status": "ok",
            "collections": len(collections)
        }
    except Exception as e:
        health["checks"]["chromadb"] = {
            "status": "error",
            "error": str(e)
        }
        health["status"] = "degraded"

    # Verify Groq API key
    try:
        from config import GROQ_API_KEY
        if GROQ_API_KEY and len(GROQ_API_KEY) > 10:
            health["checks"]["groq_api"] = {
                "status": "ok",
                "key_configured": True
            }
        else:
            health["checks"]["groq_api"] = {
                "status": "error",
                "key_configured": False,
                "error": "GROQ_API_KEY not set or invalid"
            }
            health["status"] = "degraded"
    except Exception as e:
        health["checks"]["groq_api"] = {
            "status": "error",
            "error": str(e)
        }
        health["status"] = "degraded"

    logger.info("Health check", extra=health["checks"])
    return health