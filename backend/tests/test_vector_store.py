from app.services.document_loader import load_pdf
from app.services.chunking import split_documents
from app.services.vector_store import vector_store

# 1. Load PDF
documents = load_pdf("app/uploads/resume.pdf")

# 2. Split into chunks
chunks = split_documents(documents)

# 3. Store chunks in ChromaDB
ids = vector_store.add_documents(chunks)

print("Total Chunks Stored:", len(ids))

# 4. Verify stored documents
print("Total Documents in ChromaDB:", vector_store._collection.count())