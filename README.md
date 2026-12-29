# RAGify AI – Intelligent Multi-Document RAG Assistant

An AI-powered multi-document question-answering application built using **Retrieval-Augmented Generation (RAG)**, Hybrid Search, CrossEncoder Reranking, Google Gemini, FastAPI and React.

RAGify AI enables users to upload PDF documents and ask questions in natural language. It retrieves relevant document context and generates context-aware, grounded responses using an LLM.

## Key Features

- **PDF Processing:** Upload, extract and process PDF documents.
- **Retrieval-Augmented Generation:** Generate context-aware answers using retrieved document content.
- **Hybrid Retrieval:** Combine BM25 keyword search and vector similarity search.
- **CrossEncoder Reranking:** Improve retrieval relevance by reranking candidate document chunks.
- **LLM Integration:** Generate responses using Google Gemini.
- **Semantic Embeddings:** Generate document and query embeddings using Google Gemini Embedding API.
- **Multi-User Authentication:** Secure registration and login with JWT-based authentication.
- **Document Management:** Upload, view and delete user-owned documents.
- **Chat Interface:** Manage conversations with chat history and document-based Q&A.
- **RAG Evaluation:** Evaluate retrieval and answer quality using RAGAS.
- **Dashboard:** Monitor document statistics and evaluation information.
- **Responsive UI:** Access the application through desktop and mobile browsers.

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[FastAPI Backend]

    B --> C[JWT Authentication]
    B --> D[Document Processing]

    D --> E[PDF Text Extraction]
    E --> F[Text Chunking]
    F --> G[Gemini Embeddings]
    G --> H[ChromaDB]

    I[User Query] --> B
    B --> J[Query Processing]
    J --> K[Hybrid Retrieval]

    K --> L[BM25 Search]
    K --> M[Vector Search]

    L --> N[Result Fusion]
    M --> N

    N --> O[CrossEncoder Reranking]
    O --> P[Context Building]
    P --> Q[Gemini LLM]
    Q --> R[Grounded Answer]

    B <--> S[MongoDB Atlas]

    H --> K

    P --> T[RAGAS Evaluation]
    T --> U[Evaluation Reports]
```

## RAG Pipeline

The application follows a multi-stage RAG workflow:

1. **Query Processing:** Process and prepare the user's natural language query.
2. **Query Embedding:** Convert the query into a semantic vector representation.
3. **Hybrid Retrieval:** Retrieve relevant chunks using BM25 keyword search and vector similarity search.
4. **Result Fusion:** Combine results from both retrieval methods.
5. **CrossEncoder Reranking:** Rerank retrieved chunks based on query-document relevance.
6. **Context Building:** Select and prepare the most relevant context for generation.
7. **Gemini Response Generation:** Generate a grounded response using the retrieved context.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| LLM | Google Gemini |
| Embeddings | Google Gemini (`gemini-embedding-001`) |
| Vector Database | ChromaDB |
| Retrieval | BM25, Vector Search |
| Reranking | CrossEncoder |
| Database | MongoDB Atlas |
| Authentication | JWT |
| Evaluation | RAGAS |
| Version Control | Git, GitHub |

## RAG Evaluation

The application uses RAGAS to evaluate retrieval quality and generated answer performance.

**Latest recorded evaluation results:**

| Evaluation Metric | Score |
|---|---:|
| Context Precision | 0.9444 |
| Context Recall | 1.0000 |
| Faithfulness | 0.7194 |
| Answer Relevancy | 0.7921 |

- Evaluation dataset: 12 questions.
- Evaluation framework: RAGAS.

These results represent one recorded evaluation run. Actual performance may vary depending on the documents and questions.

## Project Structure

```text
RAGIFY_AI/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── core/
│   │   ├── database/
│   │   ├── rag/
│   │   ├── uploads/
│   │   └── main.py
│   │
│   ├── evaluation_reports/
│   ├── evaluate_ragas.py
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── README.md
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Python 3.12+
- Node.js and npm
- MongoDB Atlas account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd RAGIFY_AI
```

### 2. Backend Setup

Create and activate a virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

### 3. Environment Configuration

Create a `.env` file inside the backend directory.

```env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET_KEY=your_secure_secret_key
```

Replace the placeholder values with your actual credentials.

**Important:** Never commit your `.env` file or expose API keys and secret credentials in your repository.

### 4. Start the Backend

```powershell
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

Backend API:

`http://127.0.0.1:8001`

Interactive API documentation:

`http://127.0.0.1:8001/docs`

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

### 6. Production Build

To generate an optimized frontend production build:

```bash
npm run build
```

The generated production files will be available in the `dist/` directory.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload` | Upload and process PDF documents |
| GET | `/documents` | Retrieve authenticated user's documents |
| DELETE | `/documents/{document_id}` | Delete an owned document |
| POST | `/chat` | Ask document-based questions |
| GET | `/evaluation/summary` | Retrieve evaluation summary |
| GET | `/evaluation/history` | Retrieve evaluation history |
| GET | `/evaluation/questions` | Retrieve evaluation questions |

Authentication endpoints are also implemented for user registration and login.

Refer to the FastAPI Swagger documentation (`/docs`) for complete endpoint details.

## Security and Testing

The following functionality was verified during application testing:

- User registration and login.
- JWT-based authentication.
- Protected frontend routes.
- Missing and invalid token rejection.
- User-specific document listing.
- Cross-user document access protection.
- Cross-user document deletion protection.
- User-specific chat history.
- PDF upload and processing.
- Document-based RAG answer generation.
- Missing-information fallback.
- Frontend production build.
- End-to-end application workflow.

## Screenshots

Add actual application screenshots to the `screenshots/` directory.

| Dashboard | Chat Interface |
|---|---|
| ![Dashboard](screenshots/dashboard.png) | ![Chat Interface](screenshots/chat.png) |

| Documents | Evaluation |
|---|---|
| ![Documents](screenshots/documents.png) | ![Evaluation](screenshots/evaluation.png) |

## Future Improvements

- Optimize retrieval and response generation latency.
- Improve RAGAS faithfulness and answer relevancy scores.
- Support additional document formats.
- Implement streaming LLM responses.
- Expand automated testing and evaluation datasets.
- Introduce advanced retrieval strategies and query optimization.

## Author

**Bala**

B.Tech – Information Technology

Interested in Artificial Intelligence, Machine Learning, Large Language Models, Retrieval-Augmented Generation and AI Engineering.

---

**Built with Python, FastAPI, React, Google Gemini and ChromaDB.**