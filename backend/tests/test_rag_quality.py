from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from langchain_core.documents import Document
from fastapi import HTTPException

from app.routes import chat
from app.rag import rag_pipeline
from app.services import hybrid_retrieval, llm_service
from app.services.context_builder import build_context
from app.services.hybrid_retrieval import filter_user_documents
from app.services.llm_service import FALLBACK_ANSWER
from app.services.structured_extractor import extract_structured_answer


class FakeDocumentsCollection:
    def __init__(self, owners):
        self.owners = owners

    def find(self, query, projection):
        user_id = query["user_id"]
        requested_ids = query["_id"]["$in"]
        return [
            {"_id": document_id}
            for document_id in requested_ids
            if self.owners.get(document_id) == user_id
        ]


class RagQualityTests(unittest.TestCase):
    def _ranked_documents(self, user_id, score, filename):
        documents = [
            Document(
                page_content=(
                    "Biography and career context for an international "
                    "cricketer, including career milestones."
                ),
                metadata={
                    "user_id": user_id,
                    "filename": filename,
                    "source": filename,
                    "rank": rank
                }
            )
            for rank in range(10, 5, -1)
        ]
        documents.append(
            Document(
                page_content=(
                    "Format Matches Innings Runs Highest Average "
                    f"Tests 129 231 11,178 {score} 55.06"
                ),
                metadata={
                    "user_id": user_id,
                    "filename": filename,
                    "source": filename,
                    "rank": 5
                }
            )
        )
        return documents

    def _run_pipeline_with_late_fact(self, query, user_id, score, filename):
        documents = self._ranked_documents(user_id, score, filename)

        def rerank(query, documents, top_n):
            ordered = sorted(
                documents,
                key=lambda document: document.metadata["rank"],
                reverse=True
            )
            return [
                (document, float(document.metadata["rank"]))
                for document in ordered[:top_n]
            ]

        with (
            patch.object(rag_pipeline, "hybrid_search", return_value=documents),
            patch.object(rag_pipeline, "rerank_documents", side_effect=rerank)
        ):
            return rag_pipeline.run_rag_pipeline(query, user_id)

    def test_a_steve_smith_highest_test_score_is_extracted(self):
        result = self._run_pipeline_with_late_fact(
            "What was Steve Smith's highest Test score?",
            "user-a",
            "239",
            "steve-smith-profile.pdf"
        )

        self.assertEqual(result["answer"], "239 runs")
        self.assertTrue(any("239" in context for context in result["contexts"]))

    def test_b_kane_williamson_highest_test_score_is_extracted(self):
        result = self._run_pipeline_with_late_fact(
            "What was Kane Williamson's highest Test score?",
            "user-b",
            "251",
            "Kane_Williamson_Profile.pdf"
        )

        self.assertEqual(result["answer"], "251 runs")
        self.assertTrue(any("251" in context for context in result["contexts"]))

    def test_numeric_extractor_does_not_use_another_subjects_table(self):
        context = """
Document 1:
Format Matches Innings Runs Highest Average
Tests 110 195 9,515 251 54.06
Source: kane-williamson-profile.pdf
"""

        self.assertIsNone(
            extract_structured_answer(
                "What was Steve Smith's highest Test score?",
                context
            )
        )

    def test_structured_extractor_uses_filename_for_legacy_source_metadata(self):
        document = Document(
            page_content=(
                "Format Matches Innings Runs Highest Average "
                "Tests 129 231 11,178 239 55.06"
            ),
            metadata={
                "source": "7760b02b-ec15-48a8-8a3f-a802b10b5225.pdf",
                "filename": "steve-smith-profile.pdf"
            }
        )

        answer = extract_structured_answer(
            "What was Steve Smith's highest Test score?",
            build_context([document])
        )

        self.assertEqual(answer, "239 runs")

    def test_bm25_retrieves_late_fact_without_leaving_user_scope(self):
        query = "What was Steve Smith's highest Test score?"
        texts = [
            "Steve Smith's highest Test score is discussed in this biography.",
            "Steve Smith highest Test score question and Test batting record.",
            "Steve Smith played Test cricket and has a highest score.",
            "The highest Test score discussion mentions Steve Smith.",
            "Steve Smith's Test innings and score history.",
            (
                "International Career Statistics Format Matches Innings Runs "
                "Highest Average Tests 129 231 11,178 239 55.06."
            ),
            "Other career information about Australian cricket and captaincy.",
            "Additional biographical details about teams and awards."
        ]
        metadata = [
            {"user_id": "user-a", "filename": "steve-smith-profile.pdf"}
            for _ in texts
        ]

        class FakeVectorStore:
            def __init__(self):
                self.where = None

            def get(self, where, include):
                self.where = where
                return {"documents": texts, "metadatas": metadata}

        fake_store = FakeVectorStore()
        with patch.object(hybrid_retrieval, "vector_store", fake_store):
            retriever = hybrid_retrieval.build_bm25_retriever("user-a")
            results = retriever.invoke(query)

        self.assertEqual(fake_store.where, {"user_id": {"$eq": "user-a"}})
        self.assertTrue(any("239" in document.page_content for document in results))

    def test_c_user_a_cannot_validate_or_retrieve_user_b_document(self):
        with patch.object(
            chat,
            "documents_collection",
            FakeDocumentsCollection({"doc-a": "user-a", "doc-b": "user-b"})
        ):
            with self.assertRaises(HTTPException) as error:
                chat.validate_requested_documents("user-a", ["doc-b"])

        self.assertEqual(error.exception.status_code, 404)
        documents = [
            Document(page_content="User A content", metadata={"user_id": "user-a"}),
            Document(page_content="User B content", metadata={"user_id": "user-b"})
        ]
        self.assertEqual(
            [doc.page_content for doc in filter_user_documents(documents, "user-a")],
            ["User A content"]
        )
        self.assertEqual(
            hybrid_retrieval.build_metadata_filter("user-a", ["doc-b"]),
            {
                "$and": [
                    {"user_id": {"$eq": "user-a"}},
                    {"document_id": {"$in": ["doc-b"]}}
                ]
            }
        )

    def test_d_user_b_cannot_validate_or_retrieve_user_a_document(self):
        with patch.object(
            chat,
            "documents_collection",
            FakeDocumentsCollection({"doc-a": "user-a", "doc-b": "user-b"})
        ):
            with self.assertRaises(HTTPException) as error:
                chat.validate_requested_documents("user-b", ["doc-a"])

        self.assertEqual(error.exception.status_code, 404)
        documents = [
            Document(page_content="User A content", metadata={"user_id": "user-a"}),
            Document(page_content="User B content", metadata={"user_id": "user-b"})
        ]
        self.assertEqual(
            [doc.page_content for doc in filter_user_documents(documents, "user-b")],
            ["User B content"]
        )
        self.assertEqual(
            hybrid_retrieval.build_metadata_filter("user-b", ["doc-a"]),
            {
                "$and": [
                    {"user_id": {"$eq": "user-b"}},
                    {"document_id": {"$in": ["doc-a"]}}
                ]
            }
        )

    def test_e_absent_fact_returns_exact_fallback(self):
        response = SimpleNamespace(text=FALLBACK_ANSWER)
        fake_client = SimpleNamespace(
            models=SimpleNamespace(
                generate_content=Mock(return_value=response)
            )
        )
        irrelevant = Document(
            page_content="The profile lists teams and awards.",
            metadata={"user_id": "user-a", "filename": "profile.pdf"}
        )

        with (
            patch.object(rag_pipeline, "hybrid_search", return_value=[irrelevant]),
            patch.object(
                rag_pipeline,
                "rerank_documents",
                return_value=[(irrelevant, 0.5)]
            ),
            patch.object(llm_service, "client", fake_client)
        ):
            result = rag_pipeline.run_rag_pipeline(
                "What is the player's highest Test score?",
                "user-a"
            )

        self.assertEqual(result["answer"], FALLBACK_ANSWER)
        prompt = fake_client.models.generate_content.call_args.kwargs["contents"]
        self.assertIn("The profile lists teams and awards.", prompt)
        self.assertIn("What is the player's highest Test score?", prompt)

    def test_gemini_numeric_answer_not_supported_by_context_uses_fallback(self):
        fake_client = SimpleNamespace(
            models=SimpleNamespace(
                generate_content=Mock(
                    return_value=SimpleNamespace(text="The score was 999 runs.")
                )
            )
        )

        with patch.object(llm_service, "client", fake_client):
            answer = llm_service.generate_answer(
                "What was the player's highest Test score?",
                "The profile lists teams and awards."
            )

        self.assertEqual(answer, FALLBACK_ANSWER)


if __name__ == "__main__":
    unittest.main()
