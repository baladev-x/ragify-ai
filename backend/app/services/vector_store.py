
from langchain_chroma import Chroma

from app.services.embedding import embeddings
from app.core.storage import CHROMA_DIR

VECTOR_STORE_DIR = str(CHROMA_DIR)
COLLECTION_NAME = "ragify_documents"

vector_store = Chroma(
    collection_name=COLLECTION_NAME,
    embedding_function=embeddings,
    persist_directory=VECTOR_STORE_DIR
)


def get_user_retriever(user_id: str, k: int = 5):
    if not user_id:
        raise ValueError("user_id is required")

    return vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={
            "k": k,
            "filter": {"user_id": user_id}
        }
    )
