import logging
from deep_translator import GoogleTranslator
from langdetect import detect

logger = logging.getLogger("farmer_copilot.translator")

def detect_language(text: str):
    """
    Detects whether the farmer's input is in Hindi or English.
    Checks for Devanagari script first, then romanized Hindi keywords, then falls back to langdetect.
    """
    # Check for Devanagari script (actual Hindi like हिंदी)
    for char in text:
        if '\u0900' <= char <= '\u097F':
            return "hindi"

    # Check for romanized Hindi words (Mere paas, hai, hoon etc.)
    hindi_keywords = [
        "mera", "mere", "meri", "paas", "hai", "hoon", "nahi",
        "zameen", "mein", "aur", "kya", "kisan",
        "ugata", "gehun", "chahiye", "wala",
        "bhi", "toh", "se", "ke", "ka", "ki", "ko", "par"
    ]

    text_lower = text.lower()
    words = text_lower.split()
    hindi_word_count = sum(1 for word in words if word in hindi_keywords)

    if hindi_word_count >= 2:
        return "hindi"

    # Fallback to langdetect for Devanagari
    try:
        lang = detect(text)
        if lang == "hi":
            return "hindi"
    except Exception as e:
        logger.warning(f"Language detection fallback failed: {e}")

    return "english"

def translate_to_english(text: str):
    try:
        translated = GoogleTranslator(
            source="hi",
            target="en"
        ).translate(text)
        return translated
    except Exception as e:
        logger.error(f"Translation to English failed: {e}")
        return text

def translate_to_hindi(text: str):
    try:
        translated = GoogleTranslator(
            source="en",
            target="hi"
        ).translate(text)
        return translated
    except Exception as e:
        logger.error(f"Translation to Hindi failed: {e}")
        return text