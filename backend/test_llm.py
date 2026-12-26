from app.services.llm_service import generate_answer

context = """
2. Resume Analyzer

• Built an AI-powered resume analysis application.
• Developed the backend using Python and FastAPI.
• Integrated Llama 3.2 3B through Ollama.
• Implemented resume and job description comparison.
• Generated matching skills, missing skills, match score, and recommendations.
"""

questions = [
    "Which technologies are used in the Resume Analyzer project?",
    "Which LLM model is integrated?",
    "What features are implemented in the Resume Analyzer?"
]

for question in questions:

    print("\nQUESTION:", question)

    answer = generate_answer(question, context)

    print("ANSWER:", answer)