from app.services.hybrid_retrieval import hybrid_search

query = "What are the technical skills in this resume?"

results = hybrid_search(query)

for i, doc in enumerate(results):

    print(f"\nChunk {i + 1}")

    print("Content:", doc.page_content)

    print("Metadata:", doc.metadata)

    print("-" * 50)