import json
import logging
from state import AgentState
from utils.retriever import search_documents
from data.loader import SCHEMES_DB, get_document_by_name

logger = logging.getLogger("farmer_copilot.missing_doc_agent")


def missing_doc_agent(state: AgentState):
    """
    For each missing document across all eligible schemes, finds guidance
    on how to obtain it — first from ChromaDB, then from the documents database.
    """

    confirmed_schemes = state.get("eligible_schemes", [])
    missing_docs = set()

    # Collect all missing docs across all eligible schemes
    for scheme in confirmed_schemes:
        missing_docs.update(scheme.get("missing_docs", []))

    missing_docs = list(missing_docs)

    if not missing_docs:
        state["doc_guidance"] = {}
        return state

    doc_guidance = {}

    for doc_name in missing_docs:

        # Reverse lookup for schemes requiring this document
        related_schemes = [
            s["scheme_name"] for s in SCHEMES_DB
            if doc_name.lower() in [d.lower() for d in s.get("required_documents", [])]
        ]

        # Try ChromaDB first
        try:
            results = search_documents(doc_name, n_results=1)
            if results and results["documents"] and results["documents"][0]:
                doc_text = results["documents"][0][0]
                doc_guidance[doc_name] = {
                    "raw_info": doc_text,
                    "message": f"How to apply for {doc_name}:",
                    "required_by": related_schemes[:5]
                }
                continue
        except Exception as e:
            logger.warning("ChromaDB search failed for document", extra={
                "document": doc_name,
                "error": str(e)
            })

        # Fallback: load directly from documents.json
        db_doc = get_document_by_name(doc_name)
        if db_doc:
            doc_guidance[doc_name] = {
                "raw_info": json.dumps({
                    "document_name": db_doc["document_name"],
                    "apply_online": db_doc.get("apply_online", {}),
                    "apply_offline": db_doc.get("apply_offline", {}),
                    "helpline": db_doc.get("helpline", "")
                }),
                "message": f"How to apply for {doc_name}:",
                "required_by": related_schemes[:5]
            }
        else:
            doc_guidance[doc_name] = {
                "raw_info": "Information not found",
                "message": f"Please visit nearest government office for {doc_name}",
                "required_by": related_schemes[:5]
            }

    state["doc_guidance"] = doc_guidance
    return state