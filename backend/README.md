# Backend

From the repository root, set up and start the backend in PowerShell:

```powershell
Set-Location .\backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

The frontend uses `http://127.0.0.1:8001` by default. Set `VITE_API_BASE_URL` in the frontend environment to use a different backend URL.

Set `GEMINI_API_KEY` in `backend\.env` before starting the backend.

## Render persistent storage

ChromaDB's index and uploaded PDFs are stored under `RAG_DATA_DIR`. For local
development, the default is `backend\app`, preserving the existing
`app\chroma_db` and `app\uploads` locations.

On Render, attach a persistent disk to the backend service (for example, with
the mount path `/var/data`) and set the service environment variable
`RAG_DATA_DIR=/var/data`. Both the ChromaDB index and uploaded PDFs will then
survive service restarts and redeploys. Without persistent storage, Render can
discard the local index and files when an instance restarts; re-upload
documents after configuring the disk if the previous instance already lost
them. Changing `RAG_DATA_DIR` does not copy existing files; copy
`app\chroma_db` and `app\uploads` to the persistent disk before switching.
If the files were already lost, the index cannot be restored by this setting;
re-ingest the original PDFs and reconcile any stale document records in
MongoDB.

Detailed chunk, context, and prompt diagnostics are disabled by default. To
enable them for local development, set `APP_ENV=development` and
`RAG_DEBUG_CONTENT=true`, then run Uvicorn with `--log-level debug`. These
diagnostics are not enabled when `APP_ENV` is `production`.
