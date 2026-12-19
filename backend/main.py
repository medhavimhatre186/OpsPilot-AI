
from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import User, AnalysisHistory, Alert

from auth import router as auth_router, get_current_user
from alerts import router as alerts_router

from log_analyzer import analyze_logs
from anomaly_detector import detect_anomaly
from ai_service import generate_ai_response
from troubleshooting import generate_recommendations

import psutil
import platform
import os
import json


# ==========================================
# INITIALIZE DATABASE TABLES
# ==========================================

Base.metadata.create_all(bind=engine)


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="OpsPilot AI",
    description="AI-Powered DevOps Monitoring Platform",
    version="1.0.0"
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

cors_origins = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173"
).split(",")

cors_origins = [
    origin.strip().rstrip("/")
    for origin in cors_origins
    if origin.strip()
]

# Explicitly allow deployed frontend
frontend_origin = "https://opspilot-ai-frontend-two.vercel.app"

if frontend_origin not in cors_origins:
    cors_origins.append(frontend_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# REGISTER ROUTERS
# ==========================================

app.include_router(auth_router)
app.include_router(alerts_router)


# ==========================================
# HELPER: SAVE ANALYSIS HISTORY
# ==========================================

def save_analysis(
    db: Session,
    user_id: int,
    filename: str,
    analysis_type: str,
    result: str
):
    history = AnalysisHistory(
        user_id=user_id,
        filename=filename,
        analysis_type=analysis_type,
        status="completed",
        result=result
    )

    db.add(history)
    db.commit()
    db.refresh(history)

    return history


# ==========================================
# HOME ENDPOINT
# ==========================================

@app.get("/")
def home():
    return {
        "message": "Welcome to OpsPilot AI!",
        "status": "Backend is running"
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "application": "OpsPilot AI"
    }


# ==========================================
# SYSTEM MONITORING
# ==========================================

@app.get("/api/system-stats")
def system_stats(current_user=Depends(get_current_user)):

    return {
        "cpu_usage": psutil.cpu_percent(interval=1),
        "memory_usage": psutil.virtual_memory().percent,
        "disk_usage": psutil.disk_usage("/").percent,
        "platform": platform.system(),
        "processor": platform.processor()
    }


# ==========================================
# TRADITIONAL LOG ANALYSIS
# ==========================================

@app.post("/api/analyze-logs")
async def upload_logs(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if not file.filename or not file.filename.lower().endswith((".log", ".txt")):
        raise HTTPException(
            status_code=400,
            detail="Only .log and .txt files are supported"
        )

    content = await file.read()

    if len(content) > 2 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must be under 2 MB"
        )

    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="File must contain valid UTF-8 text"
        )

    result = analyze_logs(text)

    history = save_analysis(
        db=db,
        user_id=current_user.id,
        filename=file.filename,
        analysis_type="traditional",
        result=json.dumps(result, ensure_ascii=False, default=str)
    )

    return {
        "filename": file.filename,
        "status": "analysis_completed",
        "analysis": result,
        "history_id": history.id
    }


# ==========================================
# AI ANOMALY DETECTION
# ==========================================

@app.get("/api/anomaly-detection")
def anomaly_detection(current_user=Depends(get_current_user)):

    cpu = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory().percent
    disk = psutil.disk_usage("/").percent

    result = detect_anomaly(
        cpu_usage=cpu,
        memory_usage=memory,
        disk_usage=disk
    )

    return result


# ==========================================
# TROUBLESHOOTING ASSISTANT
# ==========================================

@app.get("/api/troubleshooting")
def troubleshooting(current_user=Depends(get_current_user)):

    cpu = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory().percent
    disk = psutil.disk_usage("/").percent

    result = generate_recommendations(
        cpu=cpu,
        memory=memory,
        disk=disk
    )

    return result


# ==========================================
# AI LOG ANALYSIS
# ==========================================

@app.post("/api/ai-log-analysis")
async def ai_log_analysis(
    file: UploadFile = File(...),
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if not file.filename or not file.filename.lower().endswith((".log", ".txt")):
        raise HTTPException(
            status_code=400,
            detail="Only .log and .txt files are supported"
        )

    content = await file.read()

    if len(content) > 2 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must be under 2 MB"
        )

    try:
        log_text = content.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="File must contain valid UTF-8 text"
        )

    prompt = f"""
You are an expert DevOps Engineer and Site Reliability Engineer.

Analyze the following system log carefully.

Generate a professional troubleshooting report using these exact sections:

1. EXECUTIVE SUMMARY
Briefly explain what is happening in the log.

2. ERROR AND WARNING DETECTION
Identify important errors and warnings.
Mention the relevant log messages.

3. ROOT CAUSE ANALYSIS
Explain the most likely reasons behind the detected issues.
Do not invent causes that are not supported by the logs.

4. RECOMMENDED SOLUTIONS
Give practical, numbered steps to resolve each issue.

5. SEVERITY ASSESSMENT
Classify the overall situation as:
CRITICAL, HIGH, MEDIUM, or LOW.
Explain why.

6. PREVENTION
Suggest ways to prevent these issues in the future.

Use simple professional English.
Be specific and avoid unnecessary explanations.
If no errors are found, clearly state that.

SYSTEM LOGS:
{log_text[:12000]}
"""

    try:
        ai_result = generate_ai_response(prompt)
    except Exception:
        raise HTTPException(
            status_code=503,
            detail="AI analysis is temporarily unavailable. Please try again later."
        )

    history = save_analysis(
        db=db,
        user_id=current_user.id,
        filename=file.filename,
        analysis_type="ai",
        result=ai_result
    )

    return {
        "filename": file.filename,
        "status": "AI analysis completed",
        "analysis": ai_result,
        "history_id": history.id
    }


# ==========================================
# GET ANALYSIS HISTORY
# ==========================================

@app.get("/api/analysis-history")
def get_analysis_history(
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    history = (
        db.query(AnalysisHistory)
        .filter(AnalysisHistory.user_id == current_user.id)
        .order_by(AnalysisHistory.created_at.desc())
        .all()
    )

    return {
        "total": len(history),
        "history": [
            {
                "id": item.id,
                "filename": item.filename,
                "analysis_type": item.analysis_type,
                "status": item.status,
                "result": item.result,
                "created_at": (
                    item.created_at.isoformat()
                    if item.created_at else None
                )
            }
            for item in history
        ]
    }


# ==========================================
# DELETE ANALYSIS HISTORY
# ==========================================

@app.delete("/api/analysis-history/{history_id}")
def delete_analysis_history(
    history_id: int,
    current_user=Depends(get_current_user),
    db: Session = Depends(get_db)
):

    history = (
        db.query(AnalysisHistory)
        .filter(
            AnalysisHistory.id == history_id,
            AnalysisHistory.user_id == current_user.id
        )
        .first()
    )

    if not history:
        raise HTTPException(
            status_code=404,
            detail="Analysis history not found"
        )

    db.delete(history)
    db.commit()

    return {
        "message": "Analysis history deleted successfully",
        "history_id": history_id
    }
