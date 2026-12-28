
import json
from pathlib import Path

from app.rag.rag_pipeline import run_rag_pipeline


def test_ragas_dataset_generation():

    user_id = "test_user_001"

    questions = [
        "What are the programming languages?",
        "Which frontend technologies are used?",
        "Which databases are mentioned?",
        "Which backend technologies are used?",
        "Which backend frameworks are mentioned?",
        "What authentication mechanism is implemented?",
        "What authorization mechanism is implemented?",
        "What type of APIs were developed?",
        "What features are available in the job application system?",
        "Which technologies are used in the Resume Analyzer project?",
        "What technical skills are mentioned?",
        "What are the soft skills?"
    ]

    ground_truths = [
        "Java, JavaScript, and Python.",
        "HTML, CSS, JavaScript, React.js, and Vite.",
        "MongoDB and MySQL.",
        "Node.js, Express.js, and FastAPI.",
        "Express.js and FastAPI.",
        "JWT-based authentication.",
        "Role-based authorization.",
        "REST APIs.",
        "Job application tracking and interview scheduling.",
        "Python, FastAPI, and Llama 3.2 3B.",
        "Python programming, full-stack web development, and machine learning fundamentals.",
        "Problem solving, teamwork, communication, and quick learning."
    ]

    evaluation_data = []

    for question, ground_truth in zip(questions, ground_truths):

        print("\n" + "=" * 60)
        print("QUESTION:", question)
        print("=" * 60)

        result = run_rag_pipeline(question, user_id)

        assert isinstance(result, dict)
        assert "answer" in result
        assert "contexts" in result

        print("\nGENERATED ANSWER:")
        print(result["answer"])

        contexts = result["contexts"]

        print("\nEVALUATION CONTEXTS:")

        for index, context in enumerate(contexts):
            print(f"\nContext {index + 1}:")
            print(context)

        evaluation_data.append({
            "question": question,
            "answer": result["answer"],
            "contexts": contexts,
            "ground_truth": ground_truth
        })

    # Save evaluation dataset
    output_path = Path(__file__).resolve().parent / "evaluation_data.json"

    with open(output_path, "w", encoding="utf-8") as file:
        json.dump(
            evaluation_data,
            file,
            indent=4,
            ensure_ascii=False
        )

    print("\nEvaluation data saved successfully!")
    print("Total Evaluation Questions:", len(evaluation_data))

    assert len(evaluation_data) == len(questions)
