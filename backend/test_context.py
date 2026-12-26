from app.services.retrieval import retrieve_documents
from app.services.context_builder import build_context

query = "What are the technical skills in this resume?"

# Retrieve relevant documents
results = retrieve_documents(query, k=3)

# Extract document objects
documents = [doc for doc, score in results]

# Build context
context = build_context(documents)

print("USER QUERY:")
print(query)

print("\nCONSTRUCTED CONTEXT:")
print(context)