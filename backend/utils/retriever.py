import sys
import os
import logging

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

import chromadb
import chromadb.utils.embedding_functions as ef
from pathlib import Path
ef.ONNXMiniLM_L6_V2.DOWNLOAD_PATH = Path(BASE_DIR) / "vectorstore" / "onnx_models" / ef.ONNXMiniLM_L6_V2.MODEL_NAME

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



CROP_CATEGORIES = {
    "maize": ["foodcrops", "coarsecereals", "kharif"],
    "wheat": ["foodcrops", "rabi"],
    "paddy": ["foodcrops", "rice", "kharif"],
    "rice": ["foodcrops", "paddy", "kharif"],
    "bajra": ["foodcrops", "coarsecereals", "kharif"],
    "jowar": ["foodcrops", "coarsecereals", "kharif"],
    "gram": ["pulses", "rabi"],
    "chana": ["pulses", "gram", "rabi"],
    "moong": ["pulses", "kharif"],
    "urad": ["pulses", "kharif"],
    "groundnut": ["oilseeds", "kharif"],
    "mustard": ["oilseeds", "sarson", "rabi"],
    "soybean": ["oilseeds", "kharif"],
    "sunflower": ["oilseeds"],
    "sugarcane": ["cashcrops"],
    "cotton": ["cashcrops", "kharif"],
    "jute": ["cashcrops", "kharif"],
    "mulberry": ["sericulture", "non-mulberry"],
    "sericulture": ["mulberry", "non-mulberry"],
    "silk": ["mulberry", "non-mulberry", "sericulture"],
    "fruits": ["perishablecrops", "vegetables", "flowers", "horticulture"],
    "vegetables": ["perishablecrops", "fruits", "flowers", "horticulture"],
    "flowers": ["perishablecrops", "fruits", "vegetables", "horticulture"],
    "spices": ["horticulture"],
    "horticulture": ["fruits", "vegetables", "flowers", "spices"],
    "tree": ["treefarming", "agroforestry"],
    "treefarming": ["tree", "agroforestry"],
    "agroforestry": ["tree", "treefarming"],
    "dairy": ["dairyfarming", "livestock", "livestockfarming"],
    "dairyfarming": ["dairy", "livestock", "livestockfarming"],
    "livestock": ["livestockfarming", "dairy", "dairyfarming"],
    "livestockfarming": ["livestock", "dairy", "dairyfarming"],
    "poultry": ["poultryfarming"],
    "poultryfarming": ["poultry"],
    "fisheries": ["aquaculture"],
    "aquaculture": ["fisheries"],
    "bamboo": ["bamboofarming"],
    "bamboofarming": ["bamboo"],
    "organic": ["organicfarming"],
    "organicfarming": ["organic"],
}


def _normalize(value):
    return str(value).strip().lower().replace(" ", "").replace("-", "")


def _expand_crop_terms(raw_crop):
    tokens = [
        t.strip().replace(" ", "").replace("-", "")
        for t in str(raw_crop).lower().replace(" and ", ",").replace("&", ",").split(",")
        if t.strip()
    ]
    expanded = set(tokens)
    for t in tokens:
        expanded.update(CROP_CATEGORIES.get(t, []))
    return expanded


def _crop_compatible(farmer_crop, scheme_metadata):
    if not farmer_crop:
        return True

    from data.loader import get_scheme_by_name
    scheme_obj = get_scheme_by_name(scheme_metadata.get("scheme_name", ""))
    if not scheme_obj:
        return True

    scheme_crops_raw = scheme_obj.get("eligibility", {}).get("crop_type", ["all"])
    scheme_crops = [_normalize(c) for c in scheme_crops_raw]

    if "all" in scheme_crops:
        return True

    farmer_terms = _expand_crop_terms(farmer_crop)
    scheme_terms = set()
    for sc in scheme_crops:
        scheme_terms.add(sc)
        scheme_terms.update(CROP_CATEGORIES.get(sc, []))

    return bool(farmer_terms & scheme_terms)


def _boost_score(distance, farmer_profile, scheme_metadata):
    from data.loader import get_scheme_by_name
    scheme_obj = get_scheme_by_name(scheme_metadata.get("scheme_name", ""))
    if not scheme_obj:
        return distance

    eligibility = scheme_obj.get("eligibility", {})
    boost = 0.0

    farmer_gender = _normalize(farmer_profile.get("gender", ""))
    scheme_gender = _normalize(eligibility.get("gender", "all"))
    if farmer_gender and scheme_gender != "all" and farmer_gender == scheme_gender:
        boost += 0.15

    farmer_caste = _normalize(farmer_profile.get("caste", ""))
    scheme_castes = [_normalize(c) for c in eligibility.get("caste", ["all"])]
    if farmer_caste and "all" not in scheme_castes and farmer_caste in scheme_castes:
        boost += 0.10

    farmer_crop = farmer_profile.get("crop_type", "")
    if farmer_crop:
        scheme_crops_raw = eligibility.get("crop_type", ["all"])
        scheme_crops = [_normalize(c) for c in scheme_crops_raw]
        if "all" not in scheme_crops:
            farmer_terms = _expand_crop_terms(farmer_crop)
            scheme_terms = set(scheme_crops)
            if farmer_terms & scheme_terms:
                boost += 0.10

    return distance - boost


def _build_where_filter(farmer_profile):
    conditions = []

    farmer_state = farmer_profile.get("state", "")
    if farmer_state:
        normalized_state = farmer_state.strip().lower()
        conditions.append({
            "$or": [
                {"state": {"$eq": normalized_state}},
                {"state": {"$eq": "all"}},
            ]
        })

    farmer_gender = farmer_profile.get("gender", "")
    if farmer_gender:
        normalized_gender = farmer_gender.strip().lower()
        conditions.append({
            "$or": [
                {"gender": {"$eq": normalized_gender}},
                {"gender": {"$eq": "all"}},
            ]
        })

    if len(conditions) == 0:
        return None
    if len(conditions) == 1:
        return conditions[0]
    return {"$and": conditions}


def search_schemes(query, n_results=10, where_filter=None):
    try:
        collection = get_schemes_collection()
        kwargs = {"query_texts": [query], "n_results": n_results}
        if where_filter:
            kwargs["where"] = where_filter
        results = collection.query(**kwargs)
        return results
    except Exception as e:
        logger.error("Scheme search failed", extra={"error": str(e), "query": query[:60]})
        return {"metadatas": [[]], "documents": [[]], "distances": [[]]}


def search_documents(query, n_results=10):
    try:
        collection = get_documents_collection()
        results = collection.query(query_texts=[query], n_results=n_results)
        return results
    except Exception as e:
        logger.error("Document search failed", extra={"error": str(e), "query": query[:60]})
        return {"metadatas": [[]], "documents": [[]]}


def agentic_retrieve(farmer_query, n_results=10, farmer_profile=None):
    profile = farmer_profile or {}
    fetch_count = max(n_results * 2, 40)

    where_filter = _build_where_filter(profile) if profile else None
    scheme_results = search_schemes(farmer_query, n_results=fetch_count, where_filter=where_filter)

    metadatas = scheme_results.get("metadatas", [[]])[0]
    documents = scheme_results.get("documents", [[]])[0]
    distances = scheme_results.get("distances", [[]])[0]

    farmer_crop = profile.get("crop_type", "")

    scored = []
    seen_names = set()
    for meta, doc, dist in zip(metadatas, documents, distances):
        name = meta.get("scheme_name", "")
        if name in seen_names:
            continue

        if farmer_crop and not _crop_compatible(farmer_crop, meta):
            continue

        adjusted = _boost_score(dist, profile, meta) if profile else dist
        scored.append((adjusted, name, meta, doc))
        seen_names.add(name)

    scored.sort(key=lambda x: x[0])
    top = scored[:n_results]

    scheme_names = [entry[1] for entry in top]
    scheme_metadatas = [entry[2] for entry in top]
    scheme_docs = [entry[3] for entry in top]

    doc_results = search_documents(farmer_query, n_results=n_results)
    doc_names = [meta["document_name"] for meta in doc_results["metadatas"][0]]
    doc_texts = doc_results["documents"][0]

    return {
        "schemes": {
            "names": scheme_names,
            "metadatas": scheme_metadatas,
            "details": scheme_docs
        },
        "documents": {
            "names": doc_names,
            "metadatas": doc_results["metadatas"][0],
            "details": doc_texts
        }
    }

