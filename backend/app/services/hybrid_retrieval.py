
import logging

from langchain_classic.retrievers import EnsembleRetriever
from langchain_community.retrievers import BM25Retriever
from langchain_core.documents import Document

from app.services.vector_store import vector_store


# --------------------------------------------------
# RETRIEVER CONFIGURATION
# --------------------------------------------------

RETRIEVAL_K = 10

logger = logging.getLogger(__name__)


# --------------------------------------------------
# BUILD USER-SPECIFIC CHROMA FILTER
# --------------------------------------------------

def build_metadata_filter(
    user_id: str,
    document_ids: list[str] | None = None
):
    """
    Restrict retrieval to documents owned by one user.

    Optionally restrict retrieval to selected document IDs.
    """

    if not user_id:
        raise ValueError("user_id is required for retrieval")

    conditions = [
        {
            "user_id": {
                "$eq": user_id
            }
        }
    ]

    if document_ids:
        conditions.append(
            {
                "document_id": {
                    "$in": document_ids
                }
            }
        )

    if len(conditions) == 1:
        return conditions[0]

    return {
        "$and": conditions
    }


# --------------------------------------------------
# FILTER USER DOCUMENTS
# --------------------------------------------------

def filter_user_documents(
    documents: list[Document],
    user_id: str,
    document_ids: list[str] | None = None
):
    """
    Apply defensive user and document ownership filtering.
    """

    if not user_id:
        raise ValueError("user_id is required")

    allowed_ids = set(document_ids) if document_ids else None

    return [
        doc
        for doc in documents
        if (
            doc.metadata.get("user_id") == user_id
            and (
                allowed_ids is None
                or doc.metadata.get("document_id") in allowed_ids
            )
        )
    ]


# --------------------------------------------------
# BUILD USER-SPECIFIC BM25 RETRIEVER
# --------------------------------------------------

def build_bm25_retriever(
    user_id: str,
    document_ids: list[str] | None = None
):
    """
    Build BM25 using only the authenticated user's chunks.
    """

    metadata_filter = build_metadata_filter(
        user_id,
        document_ids
    )

    stored_data = vector_store.get(
        where=metadata_filter,
        include=["documents", "metadatas"]
    )

    documents = stored_data.get("documents") or []
    metadatas = stored_data.get("metadatas") or []

    chunks = [
        Document(
            page_content=content,
            metadata=metadata or {}
        )
        for content, metadata in zip(documents, metadatas)
        if content
    ]

    if not chunks:
        logger.info(
            "No indexed chunks for user_id=%s",
            user_id
        )
        return None

    bm25_retriever = BM25Retriever.from_documents(chunks)

    bm25_retriever.k = RETRIEVAL_K

    logger.info(
        "Built user-scoped BM25 index user_id=%s chunks=%d",
        user_id,
        len(chunks)
    )

    return bm25_retriever


# --------------------------------------------------
# BUILD USER-SPECIFIC HYBRID RETRIEVER
# --------------------------------------------------

def get_hybrid_retriever(
    user_id: str,
    document_ids: list[str] | None = None
):
    """
    Combine user-filtered vector retrieval and BM25 retrieval.
    """

    metadata_filter = build_metadata_filter(
        user_id,
        document_ids
    )

    vector_retriever = vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={
            "k": RETRIEVAL_K,
            "filter": metadata_filter
        }
    )

    bm25_retriever = build_bm25_retriever(
        user_id,
        document_ids
    )

    if bm25_retriever is None:
        return None

    hybrid_retriever = EnsembleRetriever(
        retrievers=[
            vector_retriever,
            bm25_retriever
        ],
        weights=[0.5, 0.5]
    )

    return hybrid_retriever


# --------------------------------------------------
# HYBRID SEARCH
# --------------------------------------------------

def hybrid_search(
    query: str,
    user_id: str,
    document_ids: list[str] | None = None
):
    """
    Retrieve relevant chunks belonging only to this user.
    """

    if not user_id:
        raise ValueError("Authenticated user ID is required")

    logger.info(
        "Starting user-scoped hybrid search user_id=%s query=%r",
        user_id,
        query
    )

    hybrid_retriever = get_hybrid_retriever(
        user_id,
        document_ids
    )

    if hybrid_retriever is None:
        logger.info(
            "No indexed documents for user_id=%s",
            user_id
        )
        return []

    retrieved_documents = hybrid_retriever.invoke(query)

    results = filter_user_documents(
        retrieved_documents,
        user_id,
        document_ids
    )

    logger.info(
        "Completed user-scoped hybrid search user_id=%s chunks=%d",
        user_id,
        len(results)
    )

    return results


# --------------------------------------------------
# RETRIEVE ALL CHUNKS FROM SELECTED DOCUMENTS
# --------------------------------------------------

def retrieve_all_document_chunks(
    user_id: str,
    document_ids: list[str]
):
    """
    Retrieve all chunks from selected documents.

    This function is intended for document summarization.
    It preserves user and document isolation.
    """

    if not user_id:
        raise ValueError("Authenticated user ID is required")

    if not document_ids:
        raise ValueError("Document IDs are required")

    metadata_filter = build_metadata_filter(
        user_id,
        document_ids
    )

    stored_data = vector_store.get(
        where=metadata_filter,
        include=["documents", "metadatas"]
    )

    contents = stored_data.get("documents") or []
    metadatas = stored_data.get("metadatas") or []

    chunks = [
        Document(
            page_content=content,
            metadata=metadata or {}
        )
        for content, metadata in zip(contents, metadatas)
        if content
    ]

    # Defensive ownership filtering
    chunks = filter_user_documents(
        chunks,
        user_id,
        document_ids
    )

    # Restore original document order
    chunks.sort(
        key=lambda doc: (
            doc.metadata.get("document_id", ""),
            doc.metadata.get("page", 0),
            doc.metadata.get("chunk_index", 0)
        )
    )

    logger.info(
        "Retrieved all document chunks user_id=%s "
        "document_count=%d chunk_count=%d",
        user_id,
        len(document_ids),
        len(chunks)
    )

    return chunks


# --------------------------------------------------
# BACKWARD-COMPATIBILITY PLACEHOLDER
# --------------------------------------------------

def rebuild_bm25_index():
    """
    BM25 uses user-specific indexes built dynamically.
    """

    logger.info(
        "BM25 uses user-specific indexes. "
        "Index will be built when a user performs retrieval."
    )
