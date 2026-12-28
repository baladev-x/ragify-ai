from app.services.hybrid_retrieval import hybrid_search


def test_hybrid_search():

    query = "What are the technical skills in this resume?"
    user_id = "test_user_001"

    results = hybrid_search(query, user_id)

    assert isinstance(results, list)

    for i, doc in enumerate(results):
        print(f"\nChunk {i + 1}")
        print("Content:", doc.page_content)
        print("Metadata:", doc.metadata)

    print("\nHybrid search test completed.")