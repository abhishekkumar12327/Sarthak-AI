"""
Centralized Data Loader
Single source of truth for schemes.json and documents.json.
All agents and endpoints import from here to eliminate triple-loading.
"""

import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Load Schemes Database
SCHEMES_DB: list[dict] = []
try:
    with open(os.path.join(BASE_DIR, "data", "schemes", "schemes.json"), "r", encoding="utf-8") as f:
        SCHEMES_DB = json.load(f)
    print(f"[OK] Loaded {len(SCHEMES_DB)} schemes from database.")
except Exception as e:
    print(f"[ERROR] ERROR LOADING SCHEMES: {e}")

# Load Documents Database
DOCUMENTS_DB: list[dict] = []
try:
    with open(os.path.join(BASE_DIR, "data", "documents", "documents.json"), "r", encoding="utf-8") as f:
        DOCUMENTS_DB = json.load(f)
    print(f"[OK] Loaded {len(DOCUMENTS_DB)} documents from database.")
except Exception as e:
    print(f"[ERROR] ERROR LOADING DOCUMENTS: {e}")

# Derived Constants
SCHEME_NAMES: list[str] = [s["scheme_name"] for s in SCHEMES_DB]
DOCUMENT_NAMES: list[str] = [d["document_name"] for d in DOCUMENTS_DB]


def get_scheme_by_name(name: str) -> dict | None:
    """Find a scheme by partial case-insensitive name match."""
    return next((s for s in SCHEMES_DB if name.lower() in s["scheme_name"].lower()), None)


def get_document_by_name(name: str) -> dict | None:
    """Find a document by partial case-insensitive name match."""
    return next(
        (d for d in DOCUMENTS_DB if name.lower() in d["document_name"].lower() or d["document_name"].lower() in name.lower()),
        None
    )
