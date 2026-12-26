
from app.services.structured_extractor import extract_structured_answer


context = """
Programming Languages: Java, JavaScript, Python

Frontend: HTML, CSS, JavaScript, React.js, Vite

Database: MongoDB, MySQL
"""


questions = [
    "What are the programming languages?",
    "Which frontend technologies are used?",
    "Which databases are mentioned?"
]


for question in questions:

    answer = extract_structured_answer(
        question,
        context
    )

    print("\nQuestion:", question)
    print("Extracted Answer:", answer)
