
from sentence_transformers import CrossEncoder
from pathlib import Path

# Local model cache directory
MODEL_CACHE = Path("models/cross_encoder")

# Load model only once when this module is imported
reranker = CrossEncoder(
    "cross-encoder/ms-marco-MiniLM-L-6-v2",
    cache_folder=str(MODEL_CACHE),
    max_length=256,
    device="cpu"
)


def rerank_documents(query: str, documents: list, top_n: int = 6):

    if not documents:
        return []

    pairs = [
        [query, doc.page_content]
        for doc in documents
    ]

    scores = reranker.predict(
        pairs,
        batch_size=8,
        show_progress_bar=False
    )

    ranked_results = sorted(
        zip(documents, scores),
        key=lambda x: x[1],
        reverse=True
    )

    return ranked_results[:top_n]
