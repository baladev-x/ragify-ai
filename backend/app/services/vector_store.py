from langchain_chroma import Chroma
from app.services.embedding import embeddings

VECTOR_STORE_DIR = "app/chroma_db"

vector_store = Chroma(
    collection_name="ragify_documents",
    embedding_function=embeddings,
    persist_directory=VECTOR_STORE_DIR
)