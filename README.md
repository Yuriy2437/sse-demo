# SSE token streaming demo (FastAPI + React)

FastAPI streams an answer word by word over Server-Sent Events; a React page shows tokens in real time.

## Run

Backend (PowerShell):
cd backend
python -m venv .venv
.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

Frontend (second terminal):
cd frontend
npm install
npm run dev # open http://localhost:5173

## What it shows

- SSE endpoint with `text/event-stream`, event ids and a `done` event
- Resuming after a dropped connection via `Last-Event-ID`
- Stopping server work when the client disconnects
- React hook with cleanup, batched UI updates (50 ms) and a visible connection status

## Demo

![Token streaming over SSE: words appear one by one, status changes to done](docs/demo.gif)
