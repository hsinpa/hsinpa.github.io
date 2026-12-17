---
title: SSE-based streaming
summary: Showing an LLM's answer while it is still being written, with server-sent events from a FastAPI server.
period: Nov 2024
role: Senior Software Engineer
group: others
tags: [Python, TypeScript]
# A write-up that shares a method: the TL;DR lists takeaways, not Problem / What I did / Result (PAGE_DESIGN.md §3).
tldr:
  - "Stream the answer. A long reply from an AI agent can take up to 30 seconds, and if the app waits for all of it, the user may have left before it arrives."
  - "Use server-sent events (SSE). The answer only travels from the server to the browser, so WebSocket's two-way connection isn't needed."
  - "Give each client its own queue. The LLM adds each new piece of text to it, and the server sends it to the browser right away."
---

An LLM writes its answer a few words at a time, and one action of an AI agent can take 30 seconds. If the page waits for the whole answer, the user stares at an empty screen and wonders if anything is happening. Streaming shows each piece of text as soon as the LLM writes it. The total time is the same, but the page starts moving at once, and that feels fast. For an AI agent, I think streaming is a must.

I feel this one personally. Our chatbot at ViewSonic didn't stream, and every wait for its reply frustrated me. So when a friend and I built a psychology mentor chatbot outside work, I made sure it streamed.

## WebSocket or server-sent events

A browser has two common ways to get data the moment the server has it:

- **WebSocket** keeps a two-way connection open, so both sides can send at any time. While an LLM answer streams in, the browser sends nothing back, so half of the connection goes unused.
- **Server-sent events (SSE)** keep a one-way connection open: only the server sends. That matches an LLM answer, and it is also how ChatGPT streams its replies.

So I chose SSE. The back end was FastAPI, a Python web framework. The front end was React with Zustand, a library that keeps the app's data in one shared store, like Redux.

## One queue per client

The LLM and the browser connection run separately, so the server needs a place to pass text from one to the other. I used a queue for each client: a list where one side adds items and the other takes them out in order.

1. Each SSE connection gets a hash as its stream ID, and the server keeps one queue per ID.
2. As the LLM writes, `queue_message` adds each new piece of text to that client's queue.
3. `process_event_loop` loops for as long as the connection is open. Each time round, it takes the next message from the queue and sends it to the browser.

```py
class SSEResponseManager():
    def __init__(self):
        self._sse_dict = {}

    # Called by the LLM stream
    async def queue_message(self, stream_id: str, data: str):
        q: asyncio.Queue = self.get_sse_queue(stream_id)
        await q.put(data)

    def get_sse_queue(self, sse_id: str):
        if sse_id not in self._sse_dict or self._sse_dict[sse_id] is None:
            self._sse_dict[sse_id] = asyncio.Queue()

        return self._sse_dict[sse_id]

    async def process_event_loop(self, sse_id: str, request: Request):
        queue = self.get_sse_queue(sse_id)

        while True:
            try:
                message = await asyncio.wait_for(queue.get(), timeout=10)
                yield f"data: {message}\n\n"

            except asyncio.TimeoutError:
                # Send a heartbeat to keep the connection alive
                yield f": heartbeat\n\n"

            finally:
                if await request.is_disconnected():
                    self._sse_dict.pop(sse_id, None)


sse_manager = SSEResponseManager()

def get_sse():
    return sse_manager
```

Each message is a line that starts with `data:` and ends with a blank line; that is the whole SSE format. Two more details keep the connection healthy:

- **Heartbeat.** If no text arrives for 10 seconds, the loop sends a comment line, which the browser ignores. Without it, a connection that looks idle may be closed.
- **Cleanup.** When the browser disconnects, the server deletes that client's queue.

The browser opens the stream at `/sse/{sse_id}`. FastAPI's `StreamingResponse` sends whatever the loop yields, marked as `text/event-stream`, the content type of SSE:

```py
@app.get("/sse/{sse_id}")
async def sse_endpoint(sse_id: str, request: Request):
    """Endpoint that streams events to the client."""
    return StreamingResponse(get_sse().process_event_loop(sse_id, request), media_type="text/event-stream")
```
