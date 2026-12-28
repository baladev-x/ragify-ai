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

Detailed chunk, context, and prompt diagnostics are disabled by default. To
enable them for local development, set `APP_ENV=development` and
`RAG_DEBUG_CONTENT=true`, then run Uvicorn with `--log-level debug`. These
diagnostics are not enabled when `APP_ENV` is `production`.
