from fastapi import APIRouter
from pydantic import BaseModel

from app.rag.rag_pipeline import run_rag_pipeline

router = APIRouter()


class ChatRequest(BaseModel):
    question: str


@router.post("/chat")
def chat(request: ChatRequest):

    result = run_rag_pipeline(request.question)

    return result