
import time

from app.services.hybrid_retrieval import hybrid_search
from app.services.reranker import rerank_documents
from app.services.context_builder import build_context
from app.services.llm_service import generate_answer


def run_rag_pipeline(query: str):

    pipeline_start = time.perf_counter()

    print("\n========== RAG PIPELINE STARTED ==========")
    print("Question:", query)

    # 1. Hybrid Retrieval
    start = time.perf_counter()

    documents = hybrid_search(query)

    retrieval_time = time.perf_counter() - start

    print("\n========== HYBRID RETRIEVAL ==========")
    print("Retrieved documents:", len(documents))
    print(f"Retrieval Latency: {retrieval_time:.2f}s")

    # 2. Reranking
    start = time.perf_counter()

    reranked_results = rerank_documents(
        query,
        documents,
        top_n=3
    )

    reranking_time = time.perf_counter() - start

    print("\n========== RERANKING RESULTS ==========")

    for index, (doc, score) in enumerate(reranked_results):

        print(f"\nChunk {index + 1}")
        print("Score:", score)
        print("Content:", doc.page_content)

    print(f"Reranking Latency: {reranking_time:.2f}s")

    # 3. Extract reranked documents
    documents = [
        doc for doc, score in reranked_results
    ]

    # 4. Build context
    start = time.perf_counter()

    context = build_context(documents)

    context_time = time.perf_counter() - start

    print(f"\nContext Building Latency: {context_time:.2f}s")

    print("\nDATABASE CHECK:")
    print("MongoDB present:", "MongoDB" in context)
    print("MySQL present:", "MySQL" in context)

    print("\n========== DEBUG CONTEXT ==========")
    print(context)
    print("===================================")

    # 5. Generate answer
    start = time.perf_counter()

    answer = generate_answer(query, context)

    generation_time = time.perf_counter() - start

    print("\n========== DEBUG ANSWER ==========")
    print(answer)
    print("==================================")

    print(f"LLM Generation Latency: {generation_time:.2f}s")

    # 6. Collect unique sources
    unique_sources = []
    seen_sources = set()

    for doc in documents:

        source = doc.metadata.get("source", "Unknown")
        page = doc.metadata.get("page", "Unknown")

        source_key = (source, page)

        if source_key not in seen_sources:

            seen_sources.add(source_key)

            unique_sources.append({
                "source": source,
                "page": page
            })

    print("\n========== SOURCES ==========")
    print(unique_sources)

    # 7. Total latency
    total_time = time.perf_counter() - pipeline_start

    print("\n========== LATENCY SUMMARY ==========")
    print(f"Hybrid Retrieval : {retrieval_time:.2f}s")
    print(f"Reranking        : {reranking_time:.2f}s")
    print(f"Context Building : {context_time:.2f}s")
    print(f"LLM Generation   : {generation_time:.2f}s")
    print("-------------------------------------")
    print(f"Total Latency    : {total_time:.2f}s")

    print("\n========== RAG PIPELINE COMPLETED ==========")

    return {
        "question": query,
        "answer": answer,
        "contexts": [
            doc.page_content for doc in documents
        ],
        "sources": unique_sources
    }
