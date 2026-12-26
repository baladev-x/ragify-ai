
from app.services.document_loader import load_pdf

documents = load_pdf("app/uploads/resume.pdf")

print("Total Pages:", len(documents))

for doc in documents:
    print("Page Content:")
    print(doc.page_content)

    print("Metadata:")
    print(doc.metadata)

    print("-" * 50)
