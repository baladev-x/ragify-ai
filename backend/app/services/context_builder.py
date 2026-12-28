def build_context(documents):

    context = ""

    for i, doc in enumerate(documents):
        filename = doc.metadata.get("filename")
        source = doc.metadata.get("source") or filename or "Unknown"
        filename_context = (
            f"Filename: {filename}\n"
            if filename and filename != source
            else ""
        )

        context += f"""
Document {i + 1}:

{doc.page_content}

Source: {source}
{filename_context}Page: {doc.metadata.get('page', 'Unknown')}

-------------------------
"""

    return context