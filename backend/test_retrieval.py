from app.services.retrieval import retrieve_documents

query = "What are the technical skills in this resume?"

results = retrieve_documents(query, k=3)

for i, doc in enumerate(results):

    print(f"\nChunk {i + 1}")

    print("Content:", doc.page_content)

    print("-" * 50)