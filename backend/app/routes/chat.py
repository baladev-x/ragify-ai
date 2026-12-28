import logging

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.rag.rag_pipeline import run_rag_pipeline
from app.core.dependencies import get_current_user
from app.database.mongodb import db


router = APIRouter()
documents_collection = db["documents"]
logger = logging.getLogger(__name__)


# --------------------------------------------------
# CHAT REQUEST MODEL
# --------------------------------------------------

class ChatRequest(BaseModel):

    question: str = Field(
        min_length=1,
        max_length=5000
    )

    document_ids: list[str] | None = None


def validate_requested_documents(user_id: str, document_ids: list[str] | None):
    if not document_ids:
        return

    owned_documents = documents_collection.find(
        {
            "_id": {"$in": document_ids},
            "user_id": user_id
        },
        {"_id": 1}
    )
    owned_ids = {document["_id"] for document in owned_documents}

    if owned_ids != set(document_ids):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="One or more requested documents were not found"
        )


# --------------------------------------------------
# AUTHENTICATED CHAT ENDPOINT
# --------------------------------------------------

@router.post("/chat")
def chat(
    request: ChatRequest,
    current_user: dict = Depends(get_current_user)
):

    # Get user ID from verified JWT
    user_id = current_user["_id"]

    validate_requested_documents(user_id, request.document_ids)

    logger.info("Authenticated chat request user_id=%s", user_id)

    # Execute user-specific RAG pipeline
    result = run_rag_pipeline(
        query=request.question,
        user_id=user_id,
        document_ids=request.document_ids
    )

    return result
