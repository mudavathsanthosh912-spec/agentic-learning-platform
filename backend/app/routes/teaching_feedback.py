from fastapi import APIRouter

router = APIRouter()


@router.post("/feedback")
def teaching_feedback(content: str):

    feedback = []

    if len(content) < 100:
        feedback.append("Add more detailed explanation.")

    if "example" not in content.lower():
        feedback.append("Include real-world examples.")

    if "why" not in content.lower():
        feedback.append("Explain the reasoning behind concepts.")

    if not feedback:
        feedback.append("Content is well-structured and effective.")

    return {"feedback": feedback}