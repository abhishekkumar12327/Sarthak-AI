import json
import logging
from langchain_groq import ChatGroq
from config import GROQ_API_KEY
from state import AgentState

logger = logging.getLogger("farmer_copilot.response_agent")

llm = ChatGroq(
    model="llama-3.3-70b-versatile",
    temperature=0,
    groq_api_key=GROQ_API_KEY
)


def response_agent(state: AgentState):
    """
    Generates the final farmer-friendly response based on eligible/rejected schemes
    and any missing profile fields, using the LLM.
    """

    confirmed = state.get("eligible_schemes", [])
    rejected = state.get("rejected_schemes", [])
    guidance = state.get("doc_guidance", {})
    missing_fields = state.get("missing_fields", [])
    target_lang = state.get("language", "english")

    guidance_text = ""
    for doc, info in guidance.items():
        guidance_text += f"\n- {info['message']} {info['raw_info']}"

    missing_fields_text = ""
    if missing_fields:
        missing_fields_text = f"Missing profile information that might qualify them for more schemes: {', '.join(missing_fields)}"

    prompt = f"""
    Target Language: {target_lang.upper()}
    User Message: {state.get('user_input', '')}
    Eligible Schemes: {json.dumps([{"name": s["name"], "reason": s.get("reason", "")} for s in confirmed])}
    Rejected Schemes: {json.dumps([{"name": s["name"], "reason": s.get("reason", "")} for s in rejected])}

    STRICT RULES:
    1. List each eligible scheme with its benefit clearly.
    2. If schemes were rejected, briefly say why.
    3. {f"CRITICAL: Ask the farmer to provide these missing details so you can check more schemes: {', '.join(missing_fields)}." if missing_fields else "Do not ask for more information since no required fields are missing."}
    4. NO greetings. NO filler. NO "Namaste". NO extra schemes not in the data.
    5. Keep it short and factual.
    6. Respond in {target_lang.upper()}.
    """

    try:
        response = llm.invoke(prompt)
        state["final_response"] = response.content.strip()
    except Exception as e:
        logger.error("Response generation failed", extra={"error": str(e)})
        # Provide a fallback response so the farmer isn't left with nothing.
        if target_lang == "hindi":
            state["final_response"] = "कुछ तकनीकी समस्या आ गई है। कृपया दोबारा प्रयास करें।"
        else:
            state["final_response"] = "A technical error occurred. Please try again."

    return state
