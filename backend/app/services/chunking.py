
from langchain_text_splitters import RecursiveCharacterTextSplitter


def split_documents(documents):

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=100,
        separators=["\n\n", "\n", " ", ""]
    )

    chunks = text_splitter.split_documents(documents)

    # Assign sequential index to chunks on each page
    page_chunk_counts = {}

    for chunk in chunks:
        page = chunk.metadata.get("page", 0)

        chunk_index = page_chunk_counts.get(page, 0)

        chunk.metadata["chunk_index"] = chunk_index

        page_chunk_counts[page] = chunk_index + 1

    return chunks
