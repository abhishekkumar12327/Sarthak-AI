"""
Embedding Script — One-time Setup
===================================
Reads schemes.json and documents.json, converts them into text embeddings
using SentenceTransformer, and stores them in ChromaDB for fast retrieval.

Run this once before starting the backend:
    python utils/embedder.py
"""

import json
import os
import chromadb
import chromadb.utils.embedding_functions as ef
from pathlib import Path
from sentence_transformers import SentenceTransformer

# Resolve paths relative to the backend directory, not the current working directory.
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ef.ONNXMiniLM_L6_V2.DOWNLOAD_PATH = Path(BASE_DIR) / "vectorstore" / "onnx_models" / ef.ONNXMiniLM_L6_V2.MODEL_NAME

# Loading the embedding model for text-to-vector conversion.
model = SentenceTransformer("all-MiniLM-L6-v2")

# Connecting to ChromaDB with a persistent storage path.
CHROMA_DB_PATH = os.path.join(BASE_DIR, "vectorstore", "chroma-db")
client = chromadb.PersistentClient(path=CHROMA_DB_PATH)

# Create or get the collections for schemes and documents.
schemes_collection = client.get_or_create_collection('schemes')
documents_collection = client.get_or_create_collection("documents")


def load_and_embed_schemes():
    schemes_path = os.path.join(BASE_DIR, "data", "schemes", "schemes.json")
    with open(schemes_path, "r", encoding="utf-8") as f:
        schemes = json.load(f)

    for i, scheme in enumerate(schemes):
        eligibility = scheme.get("eligibility", {})

        text = f"""
        Scheme:{scheme['scheme_name']}
        Benefit:{scheme['benefit']}
        Land Size: {eligibility.get('land_size_min', 0)} to {eligibility.get('land_size_max', 999)} acres
        Income Limit: up to Rs {eligibility.get('income_max', 999999999)}
        Caste:{eligibility.get('caste', ['all'])}
        State:{eligibility.get('state', ['all'])}
        Crop Type:{eligibility.get('crop_type', ['all'])}
        Age: {eligibility.get('age_min', 18)} to {eligibility.get('age_max', 99)}
        Gender: {eligibility.get('gender', 'all')}
        Required Documents:{','.join(scheme.get('required_documents', []))}
        Apply Online:{scheme.get('apply_online', '')}
        Apply Offline:{scheme.get('apply_offline', '')}
        """

        states = eligibility.get("state", ["all"])
        gender = eligibility.get("gender", "all").strip().lower()

        for st in states:
            normalized_st = st.strip().lower()
            scheme_id = f"scheme_{i}_{normalized_st.replace(' ', '')}" if len(states) > 1 else f"scheme_{i}"
            schemes_collection.upsert(
                documents=[text],
                metadatas=[{
                    "scheme_name": scheme["scheme_name"],
                    "apply_online": scheme.get("apply_online", ""),
                    "apply_offline": scheme.get("apply_offline", ""),
                    "state": normalized_st,
                    "gender": gender
                }],
                ids=[scheme_id]
            )

    print(f"[OK] {len(schemes)} Schemes embedded and stored in ChromaDB")


def load_and_embed_documents():
    """Load all documents from JSON and embed them into ChromaDB."""
    docs_path = os.path.join(BASE_DIR, "data", "documents", "documents.json")
    with open(docs_path, "r", encoding="utf-8") as f:
        documents = json.load(f)

    for i, doc in enumerate(documents):
        # Convert document to readable text (handle missing keys gracefully)
        online_info = doc.get('apply_online', {})
        offline_info = doc.get('apply_offline', {})
        text = f"""
        Document: {doc['document_name']}
        Needed For Schemes: {', '.join(doc.get('needed_for_schemes', []))}
        Apply Online Website: {online_info.get('website', 'Not available')}
        Online Steps: {' | '.join(online_info.get('steps', []))}
        Offline Office: {offline_info.get('go_to', 'Not available')}
        Carry Documents: {', '.join(offline_info.get('carry_documents', []))}
        Fees: {offline_info.get('fees', 'Not available')}
        Time Taken: {offline_info.get('time_taken', 'Not available')}
        Helpline: {doc.get('helpline', 'Not available')}
        """

        documents_collection.upsert(
            documents=[text],
            metadatas=[{"document_name": doc["document_name"]}],
            ids=[f"doc_{i}"]
        )

    print(f"[OK] {len(documents)} Documents embedded and stored in ChromaDB")


if __name__ == "__main__":
    try:
        load_and_embed_schemes()
        load_and_embed_documents()
        print("\n[OK] All data embedded successfully!")
    except Exception as e:
        print(f"ERROR: {e}")
        import traceback
        traceback.print_exc()
