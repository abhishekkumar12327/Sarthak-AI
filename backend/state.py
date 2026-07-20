from typing import TypedDict, List, Optional


class AgentState(TypedDict):
    """
    Shared state that flows through the entire LangGraph pipeline.

    Each agent reads from and writes to this state dict as the farmer's query
    moves through translation → profiling → scheme retrieval → eligibility
    → document checking → response generation.
    """
    user_input: str                         # The raw message the farmer typed or spoke
    language: str                           # Detected language: "english" or "hindi"
    translated_input: str                   # The farmer's message translated to English (for processing)
    farmer_profile: dict                    # Extracted profile: land_size, income, state, caste, crop, etc.
    eligible_schemes: List[dict]            # Schemes the farmer qualifies for (after eligibility checks)
    scheme_metadatas: List[dict]            # Raw metadata from ChromaDB search results
    required_docs: List[str]               # All documents needed across eligible schemes
    missing_docs: List[str]                # Documents the farmer doesn't have yet
    doc_guidance: dict                      # How-to guidance for each missing document
    farmer_location: Optional[str]          # Farmer's village/district/state location
    farmer_docs_available: List[str]        # Documents the farmer already owns (from sidebar)
    final_response: str                     # The AI-generated response shown to the farmer
    rejected_schemes: List[dict]            # Schemes the farmer does NOT qualify for, with reasons
    needs_info_schemes: List[dict]          # Schemes that need more info to determine eligibility
    missing_fields: List[str]              # Profile fields still needed (e.g. "state", "caste")
    language_mismatch: Optional[bool]       # True if farmer's language doesn't match the selected one