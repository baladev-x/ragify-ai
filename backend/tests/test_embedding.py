
from app.services.document_loader import load_pdf
from app.services.chunking import split_documents
from app.services.embedding import generate_embeddings


# Load PDF
documents = load_pdf("app/uploads/resume.pdf")

# Chunk documents
chunks = split_documents(documents)

# Generate embeddings
vectors = generate_embeddings(chunks)

print("Total Chunks:", len(chunks))
print("Total Embeddings:", len(vectors))

for i, vector in enumerate(vectors):

    print(f"\nEmbedding {i + 1}")
    print("Vector Dimensions:", len(vector))
    print("First 5 Values:", vector[:5])
