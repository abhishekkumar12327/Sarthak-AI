import json
import os
import re
from state import AgentState
from data.loader import SCHEMES_DB

# We only show these disaster-related schemes if the farmer mentioned experiencing a flood, drought, or cyclone.
DISASTER_ONLY_SCHEMES = [
    "state disaster response fund (sdrf)",
    "national disaster response fund (ndrf)",
    "bihar krishi input anudan yojana",
]

# Default eligibility bounds used when a scheme doesn't specify limits.
DEFAULT_LAND_MAX_ACRES = 999
DEFAULT_INCOME_MAX = 999999999
DEFAULT_AGE_MIN = 18
DEFAULT_AGE_MAX = 99


def _normalize_state(raw: str) -> str:
    """Return canonical lowercase full state name, trimmed and cleaned."""
    return raw.strip().lower()


# This helps us match the everyday words a farmer uses for crops to the official categories used in scheme documents.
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
    # Other specialized farming activities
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


def _check_crop_match(farmer_crop, scheme_crops):
    """Check if farmer's crop matches scheme's allowed crops."""
    if not farmer_crop:
        return True
    raw_crop = str(farmer_crop).lower()
    farmer_crops = [c.strip().replace(" ", "").replace("-", "")
                    for c in raw_crop.replace(" and ", ",").replace("&", ",").split(",")
                    if c.strip()]
    valid_crops = [c.lower().replace(" ", "").replace("-", "") for c in scheme_crops]
    if "all" in valid_crops:
        return True
    if not farmer_crops:
        return True
    for fc in farmer_crops:
        if any(fc in vc or vc in fc for vc in valid_crops):
            return True
        categories = CROP_CATEGORIES.get(fc, [])
        if any(cat in vc or vc in cat for cat in categories for vc in valid_crops):
            return True
    return False


def eligibility_agent(state: AgentState):
    """
    Checks each retrieved scheme against the farmer's profile to determine eligibility.
    Performs rule-based checks on state, land size, income, age, caste, gender, crop, etc.
    """

    profile = state.get("farmer_profile", {})
    if "missing_fields" not in state:
        state["missing_fields"] = []

    # First, we need to extract the land size as a number.
    land_size_acres = None
    try:
        val = str(profile.get('land_size', '')).split()[0]
        land_size_acres = float(val)
    except (ValueError, IndexError):
        pass

    # Did the farmer mention a disaster?
    disaster_type = str(profile.get("disaster_type", "none")).lower()
    has_disaster = disaster_type not in ["none", "null", ""]

    target_schemes = state.get("eligible_schemes", [])

    confirmed = []
    rejected = []

    for scheme in target_schemes:
        s_name = scheme["scheme_name"]
        criteria = scheme["eligibility"]

        # If they didn't mention a disaster, we'll just skip the disaster relief schemes entirely.
        if not has_disaster and s_name.lower() in DISASTER_ONLY_SCHEMES:
            continue

        is_eligible = True
        rejection_reason = ""

        # 1. Let's make sure the state matches.
        farmer_state = _normalize_state(str(profile.get("state", "")))
        target_states = [_normalize_state(s) for s in criteria.get("state", ["all"])]
        if "all" not in target_states:
            if not farmer_state:
                is_eligible = False
                rejection_reason = "State not provided."
                if "state" not in state["missing_fields"]:
                    state["missing_fields"].append("state")
            elif farmer_state not in target_states:
                is_eligible = False
                rejection_reason = f"Only for {', '.join(criteria.get('state', []))}."

        # 2. Check if their land size meets the requirements.
        land_min = criteria.get("land_size_min", 0)
        land_max = criteria.get("land_size_max", DEFAULT_LAND_MAX_ACRES)
        if land_min > 0 or land_max < DEFAULT_LAND_MAX_ACRES:
            if land_size_acres is None:
                # We need land size but don't have it
                is_eligible = False
                rejection_reason = "Land size not provided."
                if "land_size" not in state["missing_fields"]:
                    state["missing_fields"].append("land_size")
            else:
                if land_size_acres < land_min:
                    is_eligible = False
                    rejection_reason = f"Requires at least {land_min} acres."
                elif land_size_acres > land_max:
                    is_eligible = False
                    rejection_reason = f"Limit is {land_max} acres."

        # 3. Check if they are under the maximum income limit.
        income_max = criteria.get("income_max", DEFAULT_INCOME_MAX)
        if profile.get("income"):
            try:
                inc_str = str(profile["income"]).lower().replace("rs", "").replace(",", "").strip()
                farmer_inc = float(inc_str)
                if farmer_inc > income_max:
                    is_eligible = False
                    rejection_reason = f"Income limit is {income_max}."
            except (ValueError, TypeError):
                pass

        # 4. Check if they fall within the allowed age range.
        if profile.get("age"):
            try:
                farmer_age = int(profile["age"])
                age_min = criteria.get("age_min", DEFAULT_AGE_MIN)
                age_max = criteria.get("age_max", DEFAULT_AGE_MAX)
                if farmer_age < age_min:
                    is_eligible = False
                    rejection_reason = f"Minimum age is {age_min}."
                elif farmer_age > age_max:
                    is_eligible = False
                    rejection_reason = f"Maximum age is {age_max}."
            except (ValueError, TypeError):
                pass

        # 5. Check if the scheme is restricted to certain categories or castes.
        farmer_caste = str(profile.get("caste", "")).lower()
        target_castes = [c.lower() for c in criteria.get("caste", ["all"])]
        if "all" not in target_castes:
            if not farmer_caste or farmer_caste == "null":
                is_eligible = False
                rejection_reason = "Category (Caste) not provided."
                if "caste" not in state["missing_fields"]:
                    state["missing_fields"].append("caste")
            elif farmer_caste not in target_castes:
                is_eligible = False
                rejection_reason = f"Only for {', '.join(criteria.get('caste', []))} category."

        # 6. Check if the scheme is specifically for a certain gender.
        farmer_gender = str(profile.get("gender", "")).lower()
        scheme_gender = criteria.get("gender", "all").lower()
        if scheme_gender != "all":
            if not farmer_gender or farmer_gender == "null":
                is_eligible = False
                rejection_reason = "Gender not provided."
                if "gender" not in state["missing_fields"]:
                    state["missing_fields"].append("gender")
            elif farmer_gender != scheme_gender:
                is_eligible = False
                rejection_reason = f"Only for {scheme_gender} farmers."

        # 7. Check if they grow the types of crops covered by the scheme.
        if not _check_crop_match(profile.get("crop_type"), criteria.get("crop_type", ["all"])):
            is_eligible = False
            rejection_reason = "Crop not covered by this scheme."

        # 8. Check if the scheme requires them to own the land they farm.
        if criteria.get("must_own_land", False):
            if profile.get("owns_land") is False:
                is_eligible = False
                rejection_reason = "You must own the land to be eligible."

        # 9. Ensure they aren't paying income tax if the scheme forbids it.
        if criteria.get("income_tax_payer_excluded", False):
            if profile.get("pays_income_tax") is True:
                is_eligible = False
                rejection_reason = "Income tax payers are not eligible."

        # After all those checks, we make our final decision on their eligibility.
        if is_eligible:
            ui_docs = state.get("farmer_docs_available", [])
            farmer_has = set([d.lower() for d in ui_docs])
            req_docs = scheme.get("required_documents", [])
            missing_docs = [doc for doc in req_docs if doc.lower() not in farmer_has]

            confirmed.append({
                "name": s_name,
                "status": "eligible",
                "reason": scheme.get("benefit", ""),
                "apply_online": scheme.get("apply_online", ""),
                "apply_offline": scheme.get("apply_offline", ""),
                "apply_steps": scheme.get("apply_steps", {}),
                "required_docs": req_docs,
                "missing_docs": missing_docs
            })
        else:
            rejected.append({"name": s_name, "status": "not_eligible", "reason": rejection_reason})

    state["eligible_schemes"] = confirmed
    state["rejected_schemes"] = rejected
    state["needs_info_schemes"] = []

    return state