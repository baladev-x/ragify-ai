
from app.services.document_loader import load_pdf
from app.services.chunking import split_documents

# Load PDF
documents = load_pdf("app/uploads/resume.pdf")

# Split documents
chunks = split_documents(documents)

print("Total Chunks:", len(chunks))

for i, chunk in enumerate(chunks):

    print(f"\nCHUNK {i + 1}")
    print("Content:", chunk.page_content)
    print("Metadata:", chunk.metadata)

    print("-" * 50)
