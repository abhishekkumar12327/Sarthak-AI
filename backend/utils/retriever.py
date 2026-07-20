import sys
import os
import logging

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

import chromadb

logger = logging.getLogger("farmer_copilot.retriever")

# Lazy load ChromaDB clients to avoid blocking imports.
# This lets FastAPI's lifespan handle the setup.

_client = None
_schemes_collection = None
_documents_collection = None

# Set ChromaDB path relative to the backend folder.
_CHROMA_DB_PATH = os.path.join(BASE_DIR, "vectorstore", "chroma-db")


def init_chromadb(path: str = None):
    """Set up ChromaDB client and collections on startup."""
    global _client, _schemes_collection, _documents_collection
    db_path = path or _CHROMA_DB_PATH
    _client = chromadb.PersistentClient(path=db_path)
    _schemes_collection = _client.get_or_create_collection("schemes")
    _documents_collection = _client.get_or_create_collection("documents")
    logger.info("ChromaDB initialized", extra={"path": db_path})


def get_schemes_collection():
    global _schemes_collection
    if _schemes_collection is None:
        init_chromadb()
    return _schemes_collection


def get_documents_collection():
    global _documents_collection
    if _documents_collection is None:
        init_chromadb()
    return _documents_collection


def search_schemes(query: str, n_results: int = 10):
    """Find schemes in ChromaDB matching the query."""
    try:
        collection = get_schemes_collection()
        results = collection.query(
            query_texts=[query],
            n_results=n_results
        )
        return results
    except Exception as e:
        logger.error("Scheme search failed", extra={"error": str(e), "query": query[:60]})
        return {"metadatas": [[]], "documents": [[]]}


def search_documents(query: str, n_results: int = 10):
    """Find documents in ChromaDB matching the query."""
    try:
        collection = get_documents_collection()
        results = collection.query(
            query_texts=[query],
            n_results=n_results
        )
        return results
    except Exception as e:
        logger.error("Document search failed", extra={"error": str(e), "query": query[:60]})
        return {"metadatas": [[]], "documents": [[]]}


def agentic_retrieve(farmer_query: str, n_results: int = 10):
    """
    Gets schemes and documents for the farmer's query.
    Returns names, metadata, and text content.
    """

    # Direct search without LLM checks
    scheme_results = search_schemes(farmer_query, n_results=n_results)
    retrieved_scheme_names = [
        meta["scheme_name"]
        for meta in scheme_results["metadatas"][0]
    ]
    retrieved_scheme_metadatas = scheme_results["metadatas"][0]
    retrieved_scheme_docs = scheme_results["documents"][0]

    # Fetch document details
    doc_results = search_documents(farmer_query, n_results=n_results)
    retrieved_doc_names = [
        meta["document_name"]
        for meta in doc_results["metadatas"][0]
    ]
    retrieved_doc_texts = doc_results["documents"][0]

    # Return formatted results
    return {
        "schemes": {
            "names": retrieved_scheme_names,
            "metadatas": retrieved_scheme_metadatas,
            "details": retrieved_scheme_docs
        },
        "documents": {
            "names": retrieved_doc_names,
            "metadatas": doc_results["metadatas"][0],
            "details": retrieved_doc_texts
        }
    }
