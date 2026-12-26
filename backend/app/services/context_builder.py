def build_context(documents):

    context = ""

    for i, doc in enumerate(documents):

        context += f"""
Document {i + 1}:

{doc.page_content}

Source: {doc.metadata.get('source', 'Unknown')}
Page: {doc.metadata.get('page', 'Unknown')}

-------------------------
"""

    return context