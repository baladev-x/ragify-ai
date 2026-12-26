from app.rag.rag_pipeline import run_rag_pipeline

query = "What are the technical skills in this resume?"

result = run_rag_pipeline(query)

print("\nQUESTION:")
print(result["question"])

print("\nANSWER:")
print(result["answer"])

print("\nSOURCES:")
for source in result["sources"]:
    print(source)