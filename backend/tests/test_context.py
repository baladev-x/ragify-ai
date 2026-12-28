
from unittest.mock import patch

from langchain_core.documents import Document

from app.services.context_builder import build_context


def test_build_context():

    query = "What are the technical skills in this resume?"

    documents = [
        Document(
            page_content="Programming Languages: Python, Java",
            metadata={"source": "resume.pdf", "page": 1}
        ),
        Document(
            page_content="Frameworks: FastAPI, React",
            metadata={"source": "resume.pdf", "page": 2}
        ),
    ]

    context = build_context(documents)

    assert isinstance(context, str)
    assert "Python" in context
    assert "FastAPI" in context

    print("USER QUERY:")
    print(query)

    print("\nCONSTRUCTED CONTEXT:")
    print(context)
