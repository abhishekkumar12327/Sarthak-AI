from utils.retriever import agentic_retrieve
from data.loader import get_scheme_by_name, SCHEMES_DB
from state import AgentState

# These schemes are specifically for disasters. We only include them if the farmer mentions a natural disaster like a flood or drought.
DISASTER_SCHEME_NAMES = [
    "State Disaster Response Fund (SDRF)",
    "National Disaster Response Fund (NDRF)",
    "Bihar Krishi Input Anudan Yojana",
]

# These are essential schemes that we should always consider for every farmer.
CORE_UNIVERSAL_SCHEMES = [
    "PM-KISAN",
    "Kisan Credit Card",
    "PM Kisan Maan Dhan Yojana",
    "Agri Infrastructure Fund",
    "FPO Promotion and Formation Scheme",
]


def scheme_retriever_agent(state: AgentState):
    """
    Retrieves schemes based on farmer profile.
    """

    profile = state["farmer_profile"]

    # We'll create a targeted search phrase based on what we know about the farmer.
    query_parts = []
    if profile.get("state"):
        query_parts.append(f"state {profile['state']}")
    if profile.get("land_size"):
        query_parts.append(f"{profile['land_size']} acre land farmer")
    if profile.get("income"):
        query_parts.append(f"income {profile['income']} rupees")
    if profile.get("caste"):
        query_parts.append(f"{profile['caste']} category")
    if profile.get("crop_type"):
        query_parts.append(f"{profile['crop_type']} crop")
    if profile.get("gender"):
        query_parts.append(f"{profile['gender']} farmer")

    # If they mentioned a disaster, we make sure to add keywords to find relief schemes.
    disaster_type = str(profile.get("disaster_type", "none")).lower()
    has_disaster = disaster_type not in ["none", "null", ""]
    if has_disaster:
        query_parts.append(f"crop loss disaster insurance compensation {disaster_type}")

    # We always include their original words so we don't miss anything important.
    farmer_query = state.get("translated_input", "") or state.get("user_input", "")
    search_query = f"{farmer_query} {' '.join(query_parts)}"

    # Now we search the database for the top 20 schemes that best match our phrase.
    results = agentic_retrieve(search_query, n_results=20, farmer_profile=profile)

    # We take the names we found and get their full details from the database.
    scheme_names = results["schemes"]["names"]
    scheme_dicts = []
    seen_names = set()

    for name in scheme_names:
        if name not in seen_names:
            scheme_obj = get_scheme_by_name(name)
            if scheme_obj:
                scheme_dicts.append(scheme_obj)
                seen_names.add(name)

    # Let's make sure the essential universal schemes are included in the list.
    for core_name in CORE_UNIVERSAL_SCHEMES:
        if core_name not in seen_names:
            core_obj = get_scheme_by_name(core_name)
            if core_obj:
                scheme_dicts.append(core_obj)
                seen_names.add(core_name)

    # Just to be safe, if a disaster was mentioned, we'll manually add the disaster schemes in case the search missed them.
    if has_disaster:
        for ds_name in DISASTER_SCHEME_NAMES:
            if ds_name not in seen_names:
                ds_obj = get_scheme_by_name(ds_name)
                if ds_obj:
                    scheme_dicts.append(ds_obj)
                    seen_names.add(ds_name)

    state["eligible_schemes"] = scheme_dicts
    state["scheme_metadatas"] = results["schemes"]["metadatas"]
    state["required_docs"] = results["documents"]["names"]
    

    return state