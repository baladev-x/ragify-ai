
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai

from app.services.structured_extractor import extract_structured_answer


# Load backend .env file
BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


# Gemini configuration
API_KEY = os.getenv("GEMINI_API_KEY")
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY not found in .env")

client = genai.Client(api_key=API_KEY)


def generate_answer(query: str, context: str):

    # 1. Structured extraction
    structured_answer = extract_structured_answer(query, context)

    if structured_answer is not None:
        print("\n========== STRUCTURED EXTRACTION ==========")
        print("Answer:", structured_answer)
        return structured_answer

    # 2. Gemini LLM generation
    print("\n========== GEMINI GENERATION ==========")
    print("Model:", MODEL)

    prompt = f"""
You are an accurate Retrieval-Augmented Generation assistant.

Answer the user's question using ONLY the provided context.

IMPORTANT INSTRUCTIONS:
1. Read ALL context documents carefully.
2. Identify every relevant fact related to the question.
3. Include ALL relevant technologies, tools, frameworks,
   and details mentioned in the context.
4. Never omit relevant information.
5. Do not invent facts.
6. Do not use external knowledge.
7. If the answer is unavailable, respond exactly:
   "The information is not available in the document."

CONTEXT:
{context}

QUESTION:
{query}

Provide a complete and concise answer:
"""

    response = client.models.generate_content(
        model=MODEL,
        contents=prompt
    )

    answer = response.text.strip()

    print("\n========== GEMINI ANSWER ==========")
    print(answer)

    return answer
