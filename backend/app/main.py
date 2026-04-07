from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.db import engine, Base

# ---------------- MODELS ----------------
# Import models so tables are created
from app.models.user import User
from app.models.classroom import Classroom
from app.models.enrollment import Enrollment
from app.models.score import Score
from app.models.doubt import Doubt
from app.models.submission import Submission
from app.models.chat import Chat
from app.models.notification import Notification
from app.models.attempt import Attempt
from app.models.quiz_data import StoredQuiz, StoredQuizQuestion

# ---------------- ROUTES ----------------
from app.routes.auth import router as auth_router
from app.routes.classroom import router as classroom_router
from app.routes.enrollment import router as enrollment_router
from app.routes.assistant import router as assistant_router
from app.routes.pdf import router as pdf_router
from app.routes.quiz import router as quiz_router
from app.routes.score import router as score_router
from app.routes.doubt import router as doubt_router
from app.routes.submission import router as submission_router
from app.routes.chat import router as chat_router
from app.routes.notification import router as notification_router
from app.routes.attempt import router as attempt_router
from app.routes.teaching_feedback import router as feedback_router
from app.routes.testing import router as testing_router
from app.routes.analytics import router as analytics_router
from app.routes.survey import router as survey_router

# ---------------- APP ----------------
app = FastAPI(
    title="Agentic Learning Platform",
    description="AI-powered classroom system with PDF Q&A, Quiz, and Leaderboard",
    version="1.0.0"
)

# ---------------- CORS ----------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # React frontend (change in production)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- DATABASE ----------------
# Create tables
Base.metadata.create_all(bind=engine)

# ---------------- ROUTES ----------------
app.include_router(auth_router, prefix="/auth", tags=["Auth"])
app.include_router(classroom_router, prefix="/classroom", tags=["Classroom"])
app.include_router(enrollment_router, prefix="/enrollment", tags=["Enrollment"])
app.include_router(assistant_router, prefix="/assistant", tags=["AI Assistant"])
app.include_router(pdf_router, prefix="/pdf", tags=["PDF"])
app.include_router(quiz_router, prefix="/quiz", tags=["Quiz"])
app.include_router(score_router, prefix="/score", tags=["Leaderboard"])
app.include_router(doubt_router, prefix="/doubt", tags=["Doubt"])
app.include_router(submission_router, prefix="/submission", tags=["Submission"])
app.include_router(chat_router, prefix="/chat", tags=["Agent"])
app.include_router(notification_router, prefix="/notification", tags=["Notification"])
app.include_router(attempt_router, prefix="/test", tags=["Testing"])
app.include_router(feedback_router, prefix="/teaching", tags=["Teaching"])
app.include_router(testing_router, prefix="/testing", tags=["Testing"])
app.include_router(analytics_router, prefix="/analytics", tags=["Analytics"])
app.include_router(survey_router, prefix="/survey", tags=["Survey"])
# ---------------- ROOT ----------------
@app.get("/")
def home():
    return {
        "message": "🚀 Agentic Learning Platform Backend Running"
    }
