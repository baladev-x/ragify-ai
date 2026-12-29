# RAGify AI – Intelligent Multi-Document RAG Assistant

An AI-powered document question-answering application built using Retrieval-Augmented Generation (RAG), hybrid search, CrossEncoder reranking, Gemini, FastAPI and React.

Upload PDF documents and ask questions using natural language. RAGify AI retrieves relevant document context and generates grounded answers with an LLM.

## Key Features

- **PDF Processing:** Upload and process PDF documents.
- **RAG Pipeline:** Retrieve relevant document chunks and generate contextual answers.
- **Hybrid Retrieval:** Combine BM25 keyword search and vector similarity search.
- **CrossEncoder Reranking:** Improve retrieval relevance by reranking candidate chunks.
- **LLM Integration:** Generate responses using Google Gemini.
- **Multi-User Authentication:** Registration, login and JWT-based authentication.
- **Document Management:** Upload, list and delete user-owned documents.
- **Chat Interface:** Chat history, new conversations and document-based Q&A.
- **RAG Evaluation:** Evaluate retrieval and answer quality using RAGAS.
- **Dashboard:** Monitor documents and evaluation information.

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[FastAPI Backend]
    B --> C[JWT Authentication]
    B --> D[Document Processing]
    D --> E[PDF Extraction]
    E --> F[Text Chunking]
    F --> G[Embedding Generation]
    G --> H[ChromaDB]

    I[User Query] --> B
    B --> J[Query Processing]
    J --> K[Hybrid Retrieval]
    K --> L[BM25 + Vector Search]
    L --> M[Result Fusion]
    M --> N[CrossEncoder Reranking]
    N --> O[Context Building]
    O --> P[Gemini LLM]
    P --> Q[Final Answer]

    R[MongoDB Atlas] --> B
    S[RAGAS Evaluation] --> T[Evaluation Reports]
```

## RAG Pipeline

1. Query Processing
2. Query Embedding
3. Hybrid Retrieval (BM25 + Vector Search)
4. Result Fusion
5. CrossEncoder Reranking
6. Context Building
7. Gemini Response Generation

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| LLM | Google Gemini |
| Embeddings |Google Gemini (models/gemini-embedding-001) |
| Vector Database | ChromaDB |
| Retrieval | BM25, Vector Search |
| Reranking | CrossEncoder |
| Database | MongoDB Atlas |
| Authentication | JWT |
| Evaluation | RAGAS |
| Version Control | Git, GitHub |

## RAG Evaluation

Latest recorded evaluation results:

| Metric | Score |
|---|---:|
| Context Precision | 0.9444 |
| Context Recall | 1.0000 |
| Faithfulness | 0.7194 |
| Answer Relevancy | 0.7921 |

Evaluation dataset: 12 questions.

These are recorded evaluation results, not guaranteed performance on every document or query.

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
│   │   ├── uploads/
│   │   └── main.py
│   ├── evaluation_reports/
│   └── evaluate_ragas.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── services/
│   └── package.json
│
└── README.md
```

## Installation and Setup

### Prerequisites

- Python 3.12+
- Node.js and npm
- MongoDB Atlas account
- Google Gemini API key
- Ollama (for local embedding generation)

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd RAGIFY_AI
```

### 2. Backend setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1

pip install -r backend/requirements.txt
```

Configure environment variables in the backend `.env` file:

```env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET_KEY=your_secret_key
```

### 3. Start Ollama

Install Ollama and pull the embedding model:

```bash
ollama pull nomic-embed-text
```

Ensure the Ollama service is running.

### 4. Start backend

```powershell
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

API documentation:

`http://127.0.0.1:8001/docs`

### 5. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

### 6. Production build

```bash
npm run build
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/upload` | Upload PDF |
| GET | `/documents` | List authenticated user's documents |
| DELETE | `/documents/{document_id}` | Delete owned document |
| POST | `/chat` | Ask document-based questions |
| GET | `/evaluation/summary` | Evaluation summary |
| GET | `/evaluation/history` | Evaluation history |
| GET | `/evaluation/questions` | Evaluation questions |

Authentication routes are also available through the backend API.

## Security and Testing

Verified during project testing:

- Registration and login
- JWT authentication
- Protected frontend routes
- Missing and invalid token rejection
- User-specific document listing
- Cross-user document access protection
- Cross-user document deletion protection
- User-specific chat history
- PDF upload and processing
- RAG answer generation
- Missing-information fallback
- Frontend production build
- End-to-end application workflow

## Screenshots

Add your actual project screenshots here:

| Dashboard | Chat Interface |
|---|---|
| `screenshots/dashboard.png` | `screenshots/chat.png` |

| Documents | Evaluation |
|---|---|
| `screenshots/documents.png` | `screenshots/evaluation.png` |

## Future Improvements

- Cloud deployment
- Retrieval and response latency optimization
- Improved RAGAS faithfulness and answer relevancy
- Advanced document formats
- Streaming LLM responses
- More comprehensive automated tests

## Author

**Bala**

B.Tech Information Technology

Interests: Artificial Intelligence, Machine Learning, LLMs and AI Engineering.
