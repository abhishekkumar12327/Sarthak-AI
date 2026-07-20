import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import json
import logging
from typing import Optional, List

from pydantic import BaseModel
from langchain_groq import ChatGroq
from config import GROQ_API_KEY
from state import AgentState

logger = logging.getLogger("farmer_copilot.profile_agent")

llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0,
    groq_api_key=GROQ_API_KEY
)


class FarmerProfile(BaseModel):
    """Structured output model for the LLM to extract farmer details into."""
    land_size: Optional[float] = None
    income: Optional[float] = None
    state: Optional[str] = None
    caste: Optional[str] = None
    crop_type: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    disaster_type: Optional[str] = None
    crop_loss_percent: Optional[int] = None
    owns_land: Optional[bool] = None
    pays_income_tax: Optional[bool] = None
    available_documents: List[str] = []


def profile_agent(state: AgentState):
    """
    Extracts structured farmer profile from their natural language input using an LLM.
    Handles slang, unit conversions (bigha→acres, lakhs→numbers), and regional terms.
    """
    farmer_input = state['translated_input'] \
        if state['translated_input'] \
        else state['user_input']

    prompt = f"""
    Extract farmer details from this input:
    {farmer_input}

    CRITICAL RULES:
    1. GENDER SLANG: "boy"/"man"/"admi"/"ladka"/"kisan"/"he" → "male". "girl"/"woman"/"aurat"/"ladki"/"mahila"/"she" → "female".
    2. CASTE SLANG: "open"/"unreserved"/"forward" → "general". "backward"/"pichda" → "obc". "dalit"/"harijan" → "sc". "adivasi"/"tribal"/"vanvasi" → "st".
    3. NUMBER CONVERSION: "2 lakhs" → 200000. "50 thousand" → 50000. "35 hazar" → 35000. "1 bigha" → 0.62 acres. "1 hectare" → 2.47 acres.
    4. DOCUMENT SLANG: "khatauni"/"patta"/"7/12"/"jamabandi"/"khasra" → "Land Record". "bank book"/"passbook" → "Bank Passbook". "aadhar"/"aadhaar"/"uid" → "Aadhaar Card".
    5. CROP SLANG: "gehu"/"gehun" → "wheat". "dhan"/"chawal" → "paddy". "makka"/"makki" → "maize". "chana" → "gram". "sarson" → "mustard". "moongfali" → "groundnut".
    6. DISASTER: If user mentions "flood"/"baadh"/"drought"/"sukha"/"cyclone"/"hailstorm"/"crop destroyed"/"fasal barbaad"/"crop loss"/"nuksan", extract disaster_type.
    7. If user says "my crop was destroyed" or "fasal barbaad" or "crop loss 100%" → set crop_loss_percent to 100.
    8. LAND & TAX: If user mentions they "do not own land" or are "tenant", set owns_land to False, else if they say "own land" set to True. If they mention paying income tax, set pays_income_tax to True.
    9. CRITICAL: `crop_type` MUST be a single string. If multiple crops, join them with commas (e.g. "wheat, soybean"). NEVER output an array for crop_type.
    """

    structured_llm = llm.with_structured_output(FarmerProfile)

    try:
        response = structured_llm.invoke(prompt)
        farmer_profile = response.model_dump(exclude_none=True)
    except Exception as e:
        logger.error("Profile extraction failed", extra={"error": str(e)})
        farmer_profile = {}

    # If we already have a profile, let's combine it with the new details.
    existing_profile = state.get('farmer_profile', {})
    if not isinstance(existing_profile, dict):
        existing_profile = {}

    # We'll update the existing profile with any new information we found, skipping empty ones.
    for key, value in farmer_profile.items():
        if value is not None and value != "null":
            existing_profile[key] = value

    # It's important to set the disaster type to "none" if the farmer didn't mention one.
    # That way, we won't accidentally suggest disaster relief schemes during normal conversations.
    if not existing_profile.get("disaster_type") or existing_profile.get("disaster_type") == "null":
        existing_profile["disaster_type"] = "none"

    state['farmer_profile'] = existing_profile
    return state