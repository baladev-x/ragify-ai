
import hashlib
import logging
import shutil

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from fastapi.middleware.cors import CORSMiddleware

# Authentication
from app.core.dependencies import get_current_user

# Database
from app.database.mongodb import db

# Routes
from app.routes.auth import router as auth_router
from app.routes.chat import router as chat_router
from app.routes.evaluation import router as evaluation_router

# RAG services
from app.services.document_loader import load_pdf
from app.services.chunking import split_documents
from app.services.vector_store import vector_store
from app.services.hybrid_retrieval import rebuild_bm25_index


# --------------------------------------------------
# LOGGING
# --------------------------------------------------

logger = logging.getLogger(__name__)


# --------------------------------------------------
# DATABASE COLLECTIONS
# --------------------------------------------------

documents_collection = db["documents"]


# --------------------------------------------------
# UPLOAD DIRECTORY
# --------------------------------------------------

UPLOAD_DIR = Path("app/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# SHA-256 FILE HASH
# --------------------------------------------------

def calculate_file_hash(file_path: Path) -> str:

    sha256_hash = hashlib.sha256()

    with file_path.open("rb") as file:

        for chunk in iter(
            lambda: file.read(1024 * 1024),
            b""
        ):
            sha256_hash.update(chunk)

    return sha256_hash.hexdigest()


# --------------------------------------------------
# LIFESPAN
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):

    logger.info("RAGify AI backend starting...")

    yield

    logger.info("RAGify AI backend shutting down...")


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="RAGify AI",
    description="Intelligent Multi-Document RAG Assistant",
    version="1.0.0",
    lifespan=lifespan
)


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# REGISTER ROUTERS
# --------------------------------------------------

app.include_router(auth_router)
app.include_router(chat_router)
app.include_router(evaluation_router)


# --------------------------------------------------
# ROOT
# --------------------------------------------------

@app.get("/")
def root():

    return {
        "message": "RAGify AI API is running",
        "status": "success"
    }


# --------------------------------------------------
# PDF UPLOAD
# --------------------------------------------------

@app.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):

    user_id = current_user["_id"]

    file_path = None
    document_id = str(uuid4())
    storage_filename = f"{document_id}.pdf"

    # Validate PDF extension
    if (
        not file.filename
        or not file.filename.lower().endswith(".pdf")
    ):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )

    file_path = UPLOAD_DIR / storage_filename

    try:

        # --------------------------------------------------
        # 1. SAVE UPLOADED PDF
        # --------------------------------------------------

        with file_path.open("wb") as buffer:

            shutil.copyfileobj(
                file.file,
                buffer
            )

        file_size = file_path.stat().st_size

        if file_size == 0:

            raise HTTPException(
                status_code=400,
                detail="Uploaded PDF is empty"
            )

        # --------------------------------------------------
        # 2. CALCULATE SHA-256 HASH
        # --------------------------------------------------

        file_hash = calculate_file_hash(file_path)

        logger.info(
            "PDF hash calculated user_id=%s hash=%s",
            user_id,
            file_hash
        )

        # --------------------------------------------------
        # 3. CHECK DUPLICATE FOR SAME USER
        # --------------------------------------------------

        existing_document = documents_collection.find_one({
            "user_id": user_id,
            "sha256": file_hash
        })

        if existing_document:

            logger.warning(
                "Duplicate PDF upload rejected "
                "user_id=%s existing_document_id=%s",
                user_id,
                existing_document["_id"]
            )

            file_path.unlink(missing_ok=True)

            raise HTTPException(
                status_code=409,
                detail=(
                    "This PDF has already been uploaded. "
                    "Please use the existing document."
                )
            )

        # --------------------------------------------------
        # 4. INSERT PROCESSING METADATA
        # --------------------------------------------------

        documents_collection.insert_one({

            "_id": document_id,

            "user_id": user_id,

            "filename": file.filename,

            "storage_filename": storage_filename,

            "file_size": file_size,

            "sha256": file_hash,

            "status": "processing",

            "chunk_count": 0,

            "created_at": datetime.now(timezone.utc)
        })

        # --------------------------------------------------
        # 5. LOAD PDF
        # --------------------------------------------------

        documents = load_pdf(str(file_path))

        if not documents:

            raise HTTPException(
                status_code=400,
                detail="Could not extract content from PDF"
            )

        # --------------------------------------------------
        # 6. SPLIT INTO CHUNKS
        # --------------------------------------------------

        chunks = split_documents(documents)

        if not chunks:

            raise HTTPException(
                status_code=400,
                detail="No text chunks generated from PDF"
            )

        # --------------------------------------------------
        # 7. ADD METADATA TO EVERY CHUNK
        # --------------------------------------------------

        for chunk in chunks:

            chunk.metadata["user_id"] = user_id

            chunk.metadata["document_id"] = document_id

            chunk.metadata["filename"] = file.filename

            chunk.metadata["source"] = file.filename

        # --------------------------------------------------
        # 8. STORE IN CHROMADB
        # --------------------------------------------------

        vector_store.add_documents(chunks)

        # --------------------------------------------------
        # 9. UPDATE DOCUMENT STATUS
        # --------------------------------------------------

        documents_collection.update_one(
            {
                "_id": document_id,
                "user_id": user_id
            },
            {
                "$set": {
                    "status": "ready",
                    "chunk_count": len(chunks)
                }
            }
        )

        # --------------------------------------------------
        # 10. REBUILD BM25 INDEX
        # --------------------------------------------------

        rebuild_bm25_index()

        logger.info(
            "Document uploaded successfully "
            "document_id=%s chunks=%d",
            document_id,
            len(chunks)
        )

        return {

            "message": "Document uploaded successfully",

            "document_id": document_id,

            "filename": file.filename,

            "file_size": file_size,

            "total_chunks": len(chunks),

            "status": "ready"
        }

    except HTTPException:

        raise

    except Exception as error:

        logger.exception(
            "Document upload failed"
        )

        # Mark MongoDB document as failed
        documents_collection.update_one(
            {
                "_id": document_id,
                "user_id": user_id
            },
            {
                "$set": {
                    "status": "failed"
                }
            }
        )

        # Remove incomplete uploaded file
        if file_path and file_path.exists():

            file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Document upload failed"
        )

    finally:

        await file.close()


# --------------------------------------------------
# GET AUTHENTICATED USER DOCUMENTS
# --------------------------------------------------

@app.get("/documents")
def get_documents(
    current_user: dict = Depends(get_current_user)
):

    user_id = current_user["_id"]

    documents = list(
        documents_collection.find(
            {
                "user_id": user_id
            },
            {
                "_id": 1,
                "filename": 1,
                "file_size": 1,
                "chunk_count": 1,
                "status": 1,
                "created_at": 1
            }
        ).sort(
            "created_at",
            -1
        )
    )

    result = []

    for document in documents:

        result.append({

            "document_id": document["_id"],

            "filename": document.get(
                "filename",
                "Unknown"
            ),

            "file_size": document.get(
                "file_size",
                0
            ),

            "chunk_count": document.get(
                "chunk_count",
                0
            ),

            "status": document.get(
                "status",
                "processing"
            ),

            "uploaded_at": (
                document["created_at"].isoformat()
                if document.get("created_at")
                else None
            )
        })

    return {

        "total_documents": len(result),

        "documents": result
    }


# --------------------------------------------------
# DELETE AUTHENTICATED USER DOCUMENT
# --------------------------------------------------

@app.delete("/documents/{document_id}")
def delete_document(
    document_id: str,
    current_user: dict = Depends(get_current_user)
):

    user_id = current_user["_id"]

    # Verify document ownership
    document = documents_collection.find_one({

        "_id": document_id,

        "user_id": user_id

    })

    if not document:

        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    try:

        # --------------------------------------------------
        # 1. DELETE DOCUMENT VECTORS
        # --------------------------------------------------

        vector_store.delete(
            where={
                "$and": [
                    {
                        "user_id": user_id
                    },
                    {
                        "document_id": document_id
                    }
                ]
            }
        )

        # --------------------------------------------------
        # 2. DELETE STORED PDF
        # --------------------------------------------------

        storage_filename = document.get(
            "storage_filename"
        )

        if storage_filename:

            file_path = (
                UPLOAD_DIR / storage_filename
            ).resolve()

            if file_path.parent == UPLOAD_DIR.resolve():

                if file_path.exists():

                    file_path.unlink()

        # --------------------------------------------------
        # 3. DELETE MONGODB METADATA
        # --------------------------------------------------

        documents_collection.delete_one({

            "_id": document_id,

            "user_id": user_id

        })

        # --------------------------------------------------
        # 4. REFRESH BM25 INDEX
        # --------------------------------------------------

        rebuild_bm25_index()

        logger.info(
            "Document deleted successfully document_id=%s",
            document_id
        )

        return {

            "message": "Document deleted successfully",

            "document_id": document_id
        }

    except Exception:

        logger.exception(
            "Document deletion failed"
        )

        raise HTTPException(
            status_code=500,
            detail="Failed to delete document"
        )
