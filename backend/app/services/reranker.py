import re


def rerank_documents(query: str, documents: list, top_n: int = 6):
    if not documents:
        return []

    query_terms = set(re.findall(r"\w+", query.lower()))
    if not query_terms:
        return [(doc, 1.0 / (idx + 1)) for idx, doc in enumerate(documents[:top_n])]

    scored_results = []
    for idx, doc in enumerate(documents):
        content = doc.page_content if hasattr(doc, "page_content") else str(doc)
        doc_terms = set(re.findall(r"\w+", content.lower()))
        overlap = len(query_terms & doc_terms) / len(query_terms)
        rank_bonus = 1.0 / (idx + 1)
        score = float(overlap + rank_bonus)
        scored_results.append((doc, score))

    ranked_results = sorted(
        scored_results,
        key=lambda x: x[1],
        reverse=True
    )

    return ranked_results[:top_n]
