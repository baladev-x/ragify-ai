from app.services.vector_store import vector_store


def retrieve_documents(query: str, k: int = 3):

    results = vector_store.max_marginal_relevance_search(
        query=query,
        k=k,
        fetch_k=10,
        lambda_mult=0.7
    )

    return results