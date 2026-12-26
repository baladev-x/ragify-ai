
from langchain_classic.retrievers import EnsembleRetriever
from langchain_community.retrievers import BM25Retriever

from app.services.vector_store import vector_store


# Retriever configuration
RETRIEVAL_K = 5

# Vector retriever
vector_retriever = vector_store.as_retriever(
    search_type="similarity",
    search_kwargs={"k": RETRIEVAL_K}
)


# Dynamic BM25 retriever
bm25_retriever = None


def rebuild_bm25_index():

    global bm25_retriever

    print("\n========== BUILDING BM25 INDEX ==========")

    # Get all existing documents from ChromaDB
    stored_data = vector_store.get(
        include=["documents", "metadatas"]
    )

    documents = stored_data.get("documents", [])
    metadatas = stored_data.get("metadatas", [])

    if not documents:
        bm25_retriever = None

        print("No documents available for BM25.")
        return

    # Reconstruct LangChain documents
    from langchain_core.documents import Document

    chunks = [
        Document(
            page_content=content,
            metadata=metadata or {}
        )
        for content, metadata in zip(documents, metadatas)
    ]

    # Build BM25 index
    bm25_retriever = BM25Retriever.from_documents(chunks)

    bm25_retriever.k = RETRIEVAL_K

    print("BM25 indexed chunks:", len(chunks))
    print("BM25 index ready.")


def get_hybrid_retriever():

    if bm25_retriever is None:
        rebuild_bm25_index()

    if bm25_retriever is None:
        return None

    return EnsembleRetriever(
        retrievers=[
            vector_retriever,
            bm25_retriever
        ],
        weights=[0.5, 0.5]
    )


def hybrid_search(query: str):

    print("\n========== HYBRID SEARCH ==========")
    print("Query:", query)

    hybrid_retriever = get_hybrid_retriever()

    if hybrid_retriever is None:
        print("No indexed documents found.")
        return []

    results = hybrid_retriever.invoke(query)

    print("Retrieved Chunks:", len(results))

    for index, doc in enumerate(results):

        print(f"\nChunk {index + 1}")
        print("Source:", doc.metadata.get("source", "Unknown"))
        print("Page:", doc.metadata.get("page", "Unknown"))
        print(doc.page_content)

    return results


# Build BM25 from persistent ChromaDB on startup
rebuild_bm25_index()
