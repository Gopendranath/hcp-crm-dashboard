from langchain_groq import ChatGroq
from langchain_core.language_models import BaseChatModel
from dotenv import load_dotenv
import os

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if not GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY environment variable is not set")


def get_llm() -> BaseChatModel:
    """
    Get the Groq LLM instance with primary and fallback models.
    Primary: llama-3.1-8b-instant
    Fallback: llama-3.3-70b-versatile
    """
    try:
        return ChatGroq(
            model="llama-3.1-8b-instant",
            api_key=GROQ_API_KEY,
            temperature=0.3,
        )
    except Exception as e:
        try:
            return ChatGroq(
                model="llama-3.3-70b-versatile",
                api_key=GROQ_API_KEY,
                temperature=0.3,
            )
        except Exception as fallback_error:
            raise Exception(f"Failed to initialize Groq LLM: Primary error: {e}, Fallback error: {fallback_error}")
