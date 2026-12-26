
from fastapi import FastAPI, UploadFile, File, HTTPException
from pathlib import Path
import shutil

from fastapi.middleware.cors import CORSMiddleware

from app.routes.chat import router as chat_router
from app.routes.evaluation import router as evaluation_router

from app.services.document_loader import load_pdf
from app.services.chunking import split_documents
from app.services.vector_store import vector_store
from app.services.hybrid_retrieval import rebuild_bm25_index


app = FastAPI(
    title="RAGify AI",
    description="Intelligent Multi-Document RAG Assistant",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register routers
app.include_router(chat_router)
app.include_router(evaluation_router)


UPLOAD_DIR = Path("app/uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@app.get("/")
def home():

    return {
        "message": "Welcome to RAGify AI",
        "status": "Running"
    }


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    filename = Path(file.filename).name
    file_path = UPLOAD_DIR / filename

    try:

        # 1. Save uploaded PDF
        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded PDF is empty"
            )

        with file_path.open("wb") as buffer:
            buffer.write(file_content)

        print("\n========== PDF UPLOAD ==========")
        print("Filename:", filename)

        # 2. Load PDF
        documents = load_pdf(str(file_path))

        if not documents:
            raise HTTPException(
                status_code=400,
                detail="No content found in PDF"
            )

        # 3. Split into chunks
        chunks = split_documents(documents)

        if not chunks:
            raise HTTPException(
                status_code=400,
                detail="No text chunks generated"
            )

        print("Total pages:", len(documents))
        print("Total chunks:", len(chunks))

        # 4. Add document metadata
        source = str(file_path).replace("\\", "/")

        for chunk in chunks:
            chunk.metadata["source"] = source
            chunk.metadata["filename"] = filename

        # 5. Remove previous indexing of same filename
        # This prevents duplicate chunks when the same PDF is uploaded again.
        vector_store.delete(
            where={"source": source}
        )

        # 6. Store chunks in ChromaDB
        vector_store.add_documents(chunks)

        print("Chunks stored in ChromaDB:", len(chunks))

        # 7. Rebuild BM25 using all ChromaDB documents
        rebuild_bm25_index()

        print("PDF indexing completed successfully.")

        return {
            "message": "PDF uploaded and indexed successfully",
            "filename": filename,
            "total_pages": len(documents),
            "total_chunks": len(chunks)
        }

    except HTTPException:
        raise

    except Exception as error:

        print("PDF indexing error:", str(error))

        raise HTTPException(
            status_code=500,
            detail=f"PDF indexing failed: {str(error)}"
        )

    finally:
        await file.close()
