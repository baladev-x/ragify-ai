
from app.services.hybrid_retrieval import hybrid_search
from app.services.reranker import rerank_documents


def test_reranker():

    query = "What are the technical skills in this resume?"
    user_id = "test_user_001"

    # Step 1: Hybrid retrieval
    documents = hybrid_search(query, user_id)

    assert isinstance(documents, list)

    if not documents:
        print("No documents retrieved. Skipping reranking.")
        return

    # Step 2: Reranking
    results = rerank_documents(
        query,
        documents,
        top_n=3
    )

    assert isinstance(results, list)

    # Step 3: Display results
    for i, (doc, score) in enumerate(results):

        print(f"\nChunk {i + 1}")

        print("Reranker Score:", round(float(score), 4))

        print("Content:", doc.page_content)

        print("-" * 50)
