from rank_bm25 import BM25Okapi

from app.services.document_loader import load_pdf
from app.services.chunking import split_documents


# Load documents
documents = load_pdf("app/uploads/resume.pdf")

# Create chunks
chunks = split_documents(documents)

# Tokenize chunk content
tokenized_chunks = [
    doc.page_content.lower().split()
    for doc in chunks
]

# Initialize BM25
bm25 = BM25Okapi(tokenized_chunks)


def bm25_retrieve(query: str, k: int = 3):

    tokenized_query = query.lower().split()

    scores = bm25.get_scores(tokenized_query)

    ranked_indices = scores.argsort()[::-1][:k]

    results = []

    for index in ranked_indices:
        results.append(
            (chunks[index], scores[index])
        )

    return results