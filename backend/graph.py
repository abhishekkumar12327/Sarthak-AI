import sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from langgraph.graph import StateGraph, END
from state import AgentState
from agents.profile_agent import profile_agent
from agents.scheme_retriever import scheme_retriever_agent
from agents.missing_doc_agent import missing_doc_agent
from agents.eligibility_agent import eligibility_agent
from agents.document_checker import document_checker_agent
from agents.response_agent import response_agent
from utils.translator import detect_language, translate_to_english, translate_to_hindi


def translation_node(state: AgentState):
    """Detects language and translates Hindi to English."""
    user_input = state['user_input']

    detected = detect_language(user_input)

    state["language_mismatch"] = False

    # Check for language mismatches with UI selection
    provided_lang = state.get("language", "")
    if provided_lang in ["en", "english"] and detected == "hindi":
        state["language_mismatch"] = True
        state["final_response"] = "Please speak in English, as you have selected English in the interface."
        state["translated_input"] = user_input
        return state
    elif provided_lang in ["hi", "hindi"] and detected == "english":
        state["language_mismatch"] = True
        state["final_response"] = "कृपया हिंदी में बोलें, क्योंकि आपने इंटरफ़ेस में हिंदी का चयन किया है।"
        state["translated_input"] = user_input
        return state

    language = detected
    if provided_lang in ["en", "hi", "english", "hindi"]:
        language = "hindi" if provided_lang in ["hi", "hindi"] else "english"

    if language == "hindi":
        translated = translate_to_english(user_input)
    else:
        translated = user_input

    state["language"] = language
    state["translated_input"] = translated
    return state


def response_translation_node(state: AgentState):
    """Translate response to Hindi if needed."""
    if state["language"] == "hindi":

        # Translate main response
        state["final_response"] = translate_to_hindi(state["final_response"])

        # Translate scheme reasons
        if "eligible_schemes" in state:
            for scheme in state["eligible_schemes"]:
                if "reason" in scheme:
                    scheme["reason"] = translate_to_hindi(scheme["reason"])

        if "rejected_schemes" in state:
            for scheme in state["rejected_schemes"]:
                if "reason" in scheme:
                    scheme["reason"] = translate_to_hindi(scheme["reason"])

        # Translate document guidance
        if "doc_guidance" in state:
            for doc_name, info in state["doc_guidance"].items():
                if "message" in info:
                    info["message"] = translate_to_hindi(info["message"])

    return state


# Initialize LangGraph workflow

workflow = StateGraph(AgentState)

workflow.add_node("translation_node", translation_node)
workflow.add_node("profile_agent", profile_agent)
workflow.add_node("scheme_retriever_agent", scheme_retriever_agent)
workflow.add_node("eligibility_agent", eligibility_agent)
workflow.add_node("document_checker_agent", document_checker_agent)
workflow.add_node("missing_doc_agent", missing_doc_agent)
workflow.add_node("response_agent", response_agent)
workflow.add_node("response_translation_node", response_translation_node)

# Define workflow edges


def route_after_translation(state: AgentState):
    """Skip pipeline on language mismatch."""
    if state.get("language_mismatch"):
        return END
    return "profile_agent"


workflow.set_entry_point("translation_node")
workflow.add_conditional_edges(
    "translation_node",
    route_after_translation,
    {
        "profile_agent": "profile_agent",
        END: END
    }
)
workflow.add_edge("profile_agent", "scheme_retriever_agent")
workflow.add_edge("scheme_retriever_agent", "eligibility_agent")
workflow.add_edge("eligibility_agent", "document_checker_agent")
workflow.add_edge("document_checker_agent", "missing_doc_agent")
workflow.add_edge("missing_doc_agent", "response_agent")
workflow.add_edge("response_agent", "response_translation_node")
workflow.add_edge("response_translation_node", END)

app = workflow.compile()