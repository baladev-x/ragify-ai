
import logging
import os
import re
import time

from app.services.hybrid_retrieval import (
    hybrid_search,
    retrieve_all_document_chunks
)
from app.services.reranker import rerank_documents
from app.services.context_builder import build_context
from app.services.llm_service import FALLBACK_ANSWER, generate_answer


logger = logging.getLogger(__name__)

_CONTENT_DIAGNOSTICS_ENABLED = (
    os.getenv("APP_ENV", "production").lower()
    in {"development", "dev", "local"}
    and os.getenv("RAG_DEBUG_CONTENT", "").lower()
    in {"1", "true", "yes"}
)


# --------------------------------------------------
# DETECT DOCUMENT SUMMARIZATION REQUESTS
# --------------------------------------------------

def is_summary_request(query: str) -> bool:
    """
    Detect common document summarization requests.
    """

    normalized_query = query.lower().strip()

    summary_patterns = [
        r"\bsummarize\b",
        r"\bsummarise\b",
        r"\bsummary\b",
        r"\bprovide\s+(?:me\s+)?a\s+summary\b",
        r"\bgive\s+(?:me\s+)?a\s+summary\b",
        r"\bbrief\s+overview\b",
        r"\boverview\s+of\s+(?:this|the)\s+document\b",
        r"\bkey\s+points\s+of\s+(?:this|the)\s+document\b"
    ]

    return any(
        re.search(pattern, normalized_query)
        for pattern in summary_patterns
    )


# --------------------------------------------------
# MAIN RAG PIPELINE
# --------------------------------------------------

def run_rag_pipeline(
    query: str,
    user_id: str,
    document_ids: list[str] | None = None
):

    pipeline_start = time.perf_counter()

    if not user_id:
        raise ValueError("Authenticated user ID is required")

    summary_mode = is_summary_request(query)

    logger.info(
        "RAG request started user_id=%s summary_mode=%s "
        "query=%r document_ids=%s",
        user_id,
        summary_mode,
        query,
        document_ids
    )

    # --------------------------------------------------
    # 1. RETRIEVAL
    # --------------------------------------------------

    start = time.perf_counter()

    if summary_mode and document_ids:

        # Retrieve every chunk from selected documents
        documents = retrieve_all_document_chunks(
            user_id=user_id,
            document_ids=document_ids
        )

        logger.info(
            "Document summary retrieval completed "
            "user_id=%s chunks=%d",
            user_id,
            len(documents)
        )

    else:

        # Standard hybrid retrieval
        documents = hybrid_search(
            query=query,
            user_id=user_id,
            document_ids=document_ids
        )

    retrieval_time = time.perf_counter() - start

    logger.info(
        "Retrieval completed user_id=%s summary_mode=%s "
        "chunks=%d latency_seconds=%.2f",
        user_id,
        summary_mode,
        len(documents),
        retrieval_time
    )

    if _CONTENT_DIAGNOSTICS_ENABLED:
        for index, doc in enumerate(documents, start=1):
            logger.debug(
                "Retrieved chunk=%d metadata=%r content=%r",
                index,
                doc.metadata,
                doc.page_content
            )

    # --------------------------------------------------
    # 2. HANDLE EMPTY RETRIEVAL
    # --------------------------------------------------

    if not documents:

        total_time = time.perf_counter() - pipeline_start

        logger.info(
            "No chunks retrieved for user_id=%s",
            user_id
        )

        return {
            "question": query,
            "answer": FALLBACK_ANSWER,
            "contexts": [],
            "sources": [],
            "latency": {
                "retrieval": round(retrieval_time, 2),
                "reranking": 0,
                "context_building": 0,
                "generation": 0,
                "total": round(total_time, 2)
            }
        }

    # --------------------------------------------------
    # 3. RERANKING
    # --------------------------------------------------

    reranking_time = 0

    if not summary_mode:

        start = time.perf_counter()

        reranked_results = rerank_documents(
            query=query,
            documents=documents,
            top_n=6
        )

        reranking_time = time.perf_counter() - start

        logger.info(
            "Reranking completed user_id=%s chunks=%d "
            "latency_seconds=%.2f",
            user_id,
            len(reranked_results),
            reranking_time
        )

        for index, (doc, score) in enumerate(
            reranked_results,
            start=1
        ):
            logger.debug(
                "Reranked chunk=%d score=%.4f "
                "filename=%s document_id=%s page=%s",
                index,
                float(score),
                doc.metadata.get("filename"),
                doc.metadata.get("document_id"),
                doc.metadata.get("page")
            )

            if _CONTENT_DIAGNOSTICS_ENABLED:
                logger.debug(
                    "Reranked content=%r",
                    doc.page_content
                )

        documents = [
            doc for doc, score in reranked_results
        ]

        if not documents:
            raise RuntimeError(
                "Reranking returned no documents."
            )

    else:

        logger.info(
            "Reranking skipped to preserve complete "
            "document coverage for summarization."
        )

    # --------------------------------------------------
    # 4. BUILD CONTEXT
    # --------------------------------------------------

    start = time.perf_counter()

    context = build_context(documents)

    context_time = time.perf_counter() - start

    numeric_value_count = len(
        set(
            re.findall(
                r"(?<!\w)\d[\d,]*(?:\.\d+)?%?(?!\w)",
                context
            )
        )
    )

    logger.info(
        "Context built user_id=%s summary_mode=%s "
        "chunks=%d chars=%d numeric_values=%d "
        "latency_seconds=%.2f",
        user_id,
        summary_mode,
        len(documents),
        len(context),
        numeric_value_count,
        context_time
    )

    if _CONTENT_DIAGNOSTICS_ENABLED:
        logger.debug(
            "Final RAG context user_id=%s context=%r",
            user_id,
            context
        )

    if not context.strip():
        raise RuntimeError(
            "Context builder returned an empty context."
        )

    # --------------------------------------------------
    # 5. GENERATE ANSWER
    # --------------------------------------------------

    start = time.perf_counter()

    answer = generate_answer(
        query=query,
        context=context
    )

    generation_time = time.perf_counter() - start

    logger.info(
        "Answer generated user_id=%s answer_chars=%d "
        "latency_seconds=%.2f",
        user_id,
        len(answer),
        generation_time
    )

    # --------------------------------------------------
    # 6. COLLECT UNIQUE SOURCES
    # --------------------------------------------------

    unique_sources = []
    seen_sources = set()

    for doc in documents:

        source = doc.metadata.get(
            "source",
            "Unknown"
        )

        filename = doc.metadata.get(
            "filename",
            source
        )

        page = doc.metadata.get(
            "page",
            "Unknown"
        )

        source_key = (
            doc.metadata.get("document_id"),
            source,
            page
        )

        if source_key not in seen_sources:

            seen_sources.add(source_key)

            unique_sources.append({
                "source": source,
                "filename": filename,
                "page": page
            })

    logger.info(
        "RAG sources collected user_id=%s source_count=%d",
        user_id,
        len(unique_sources)
    )

    # --------------------------------------------------
    # 7. LATENCY SUMMARY
    # --------------------------------------------------

    total_time = time.perf_counter() - pipeline_start

    logger.info(
        "RAG pipeline completed user_id=%s "
        "summary_mode=%s retrieval_seconds=%.2f "
        "reranking_seconds=%.2f context_seconds=%.2f "
        "generation_seconds=%.2f total_seconds=%.2f",
        user_id,
        summary_mode,
        retrieval_time,
        reranking_time,
        context_time,
        generation_time,
        total_time
    )

    # --------------------------------------------------
    # 8. RETURN RESULT
    # --------------------------------------------------

    return {
        "question": query,
        "answer": answer,
        "contexts": [
            doc.page_content for doc in documents
        ],
        "sources": unique_sources,
        "latency": {
            "retrieval": round(retrieval_time, 2),
            "reranking": round(reranking_time, 2),
            "context_building": round(context_time, 2),
            "generation": round(generation_time, 2),
            "total": round(total_time, 2)
        }
    }
