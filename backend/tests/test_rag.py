
from app.rag.rag_pipeline import run_rag_pipeline


def test_rag_pipeline():

    query = "What are the technical skills in this resume?"
    user_id = "test_user_001"

    # Run RAG pipeline
    result = run_rag_pipeline(query, user_id)

    # Validate response
    assert isinstance(result, dict)
    assert "question" in result
    assert "answer" in result
    assert "sources" in result

    print("\nQUESTION:")
    print(result["question"])

    print("\nANSWER:")
    print(result["answer"])

    print("\nSOURCES:")
    for source in result["sources"]:
        print(source)
