from state import AgentState
from data.loader import SCHEMES_DB


def document_checker_agent(state: AgentState):
    """
    Checks which required documents the farmer already has and identifies the missing ones.
    """

    confirmed_schemes = state["eligible_schemes"]
    farmer_has_docs = state.get("farmer_docs_available", [])
    farmer_has_lower = set(doc.lower() for doc in farmer_has_docs)

    for scheme in confirmed_schemes:
        scheme_name = scheme["name"]

        # Let's find out what documents are needed for this scheme.
        required_docs = scheme.get("required_docs", [])
        if not required_docs:
            # If we don't have them yet, we'll pull them from our main database.
            db_scheme = next((s for s in SCHEMES_DB if s["scheme_name"] == scheme_name), None)
            if db_scheme:
                required_docs = db_scheme.get("required_documents", [])

        # Now we compare what's needed against what the farmer actually has.
        missing_docs = [doc for doc in required_docs if doc.lower() not in farmer_has_lower]

        scheme["required_docs"] = required_docs
        scheme["missing_docs"] = missing_docs
    return state