from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel
from typing import Optional

app = FastAPI()

class ChatRequest(BaseModel):
    query: str
    user_id: str
    project_id: str
    repo_id: Optional[str] = None
    session_id: Optional[str] = None
    think: bool

@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    return {"status": "ok"}

client = TestClient(app)


def _demo_request() -> None:
    response = client.post(
        "/chat/stream",
        json={
            "query": "hello",
            "user_id": "9be01b6b-552d-4c37-a03c-f4441832b54b",
            "project_id": "9be01b6b-552d-4c37-a03c-f4441832b54b",
            "repo_id": "all",
            "think": False,
        },
    )

    print(response.status_code)
    print(response.json())


if __name__ == "__main__":
    _demo_request()
