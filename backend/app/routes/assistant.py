from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class AssistantRequest(BaseModel):
    message: str


@router.post("/assistant")
def assistant(data: AssistantRequest):

    # simple mock logic
    if "machine learning" in data.message.lower():
        reply = "Machine learning is a method where computers learn patterns from data and make decisions."

    elif "ai" in data.message.lower():
        reply = "Artificial Intelligence is the simulation of human intelligence in machines."

    else:
        reply = f"(Demo AI) I received your question: {data.message}"

    return {
        "response": reply
    }