import asyncio
import json
from collections.abc import AsyncIterator

from fastapi import FastAPI, Header, Request
from fastapi.responses import StreamingResponse

app = FastAPI(title="SSE token streaming demo")

ANSWER = (
    "Server-Sent Events let the server push a stream of updates to the browser "
    "over a plain HTTP connection. Here each word of the answer is sent as a "
    "separate event, the same way an LLM streams tokens."
)
TOKENS = [w + " " for w in ANSWER.split()]


def sse(event: str, data: dict, event_id: int | None = None) -> str:
    """Format one SSE message. A blank line ends the message."""
    lines = []
    if event_id is not None:
        lines.append(f"id: {event_id}")
    lines.append(f"event: {event}")
    lines.append(f"data: {json.dumps(data, ensure_ascii=False)}")
    return "\n".join(lines) + "\n\n"


async def token_stream(request: Request, start: int) -> AsyncIterator[str]:
    for i in range(start, len(TOKENS)):
        if await request.is_disconnected():  # client left: stop working
            return
        yield sse("token", {"text": TOKENS[i]}, event_id=i + 1)
        await asyncio.sleep(0.08)  # imitate model latency
    yield sse("done", {"total": len(TOKENS)})


@app.get("/api/stream")
async def stream(
    request: Request,
    last_event_id: str | None = Header(default=None),  # sent by EventSource on reconnect
):
    start = int(last_event_id) if last_event_id and last_event_id.isdigit() else 0
    return StreamingResponse(
        token_stream(request, start),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
