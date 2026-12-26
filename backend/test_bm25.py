from app.services.bm25_retrieval import bm25_retrieve

query = "What are the technical skills in this resume?"

results = bm25_retrieve(query, k=3)

for i, (doc, score) in enumerate(results):

    print(f"\nChunk {i + 1}")
    print("BM25 Score:", round(float(score), 4))
    print("Content:", doc.page_content)
    print("-" * 50)