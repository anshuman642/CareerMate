from fastapi import FastAPI, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from typing import Literal
import json
import logging
from pathlib import Path

from ai_mentor import ask_ai_mentor, stream_ai_mentor
from io import BytesIO
import re

from fastapi import UploadFile, File, Form
from pypdf import PdfReader
from database import (
    users_collection,
    profiles_collection,
    jobs_collection,
    internships_collection
)
from public_opportunities import PublicFeedError, get_public_opportunities

from schemas import (
    UserRegister,
    UserLogin,
    StudentProfileCreate,
    OpportunityCreate,
    UserOpportunityCreate
)

from auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_user_id_from_token
)

from bson import ObjectId


# ==========================================
# SECURITY
# ==========================================

security = HTTPBearer()
optional_mentor_security = HTTPBearer(auto_error=False)
logger = logging.getLogger(__name__)


# ==========================================
# FASTAPI APP
# ==========================================

app = FastAPI(
    title="CareerMate",
    description="Multi-Agent AI Career Assistant",
    version="1.0.0"
)


# ==========================================
# CORS
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:8000",
        "http://localhost:8000",
        "null"
    ],
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================
# REQUEST MODELS
# ==========================================

class MentorConversationTurn(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)


class MentorRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    history: list[MentorConversationTurn] = Field(default_factory=list, max_length=6)
    language: Literal["auto", "english", "hindi", "hinglish", "bilingual"] = "auto"
    stream: bool = False


# ==========================================
# HELPER
# ==========================================

def serialize_mongodb_document(document):

    if not document:
        return document

    if "_id" in document:
        document["_id"] = str(document["_id"])

    return document


def require_collection(collection, name: str):
    if collection is None:
        raise HTTPException(
            status_code=503,
            detail=f"{name} database is unavailable"
        )

    return collection


def get_opportunity_list(collection, opportunity_type: str):
    stored_opportunities = []
    source_errors = []

    if collection is not None:
        try:
            stored_opportunities = list(collection.find())
            for opportunity in stored_opportunities:
                serialize_mongodb_document(opportunity)
        except Exception:
            logger.exception("Could not load stored %s listings", opportunity_type)
            source_errors.append("CareerMate database listings could not be loaded.")

    try:
        public_feed = get_public_opportunities(opportunity_type)
        source_errors.extend(public_feed["source_errors"])
        public_opportunities = public_feed["opportunities"]
    except PublicFeedError as exc:
        if not stored_opportunities:
            raise HTTPException(
                status_code=502,
                detail=(
                    f"Could not load {opportunity_type} listings. "
                    f"{'; '.join(source_errors)} Public sources: {exc}"
                )
            ) from exc
        source_errors.append(str(exc))
        public_opportunities = []

    opportunities = []
    seen_urls = set()
    for opportunity in stored_opportunities + public_opportunities:
        apply_url = opportunity.get("apply_url")
        if apply_url and apply_url in seen_urls:
            continue
        if apply_url:
            seen_urls.add(apply_url)
        opportunities.append(opportunity)

    return {
        "count": len(opportunities),
        "jobs" if opportunity_type == "job" else "internships": opportunities,
        "source_errors": source_errors,
    }


# ==========================================
# HOME
# ==========================================

@app.get("/")
def home():

    return FileResponse(Path(__file__).parent / "frontend" / "home.html")


@app.get("/health")
def health():

    return {
        "message": "CareerMate API is running!",
        "database": "connected" if users_collection is not None else "unavailable"
    }


# ==========================================
# REGISTER
# ==========================================

@app.post("/register")
def register(user_data: UserRegister):

    # Password confirmation
    if user_data.password != user_data.confirm_password:

        raise HTTPException(
            status_code=400,
            detail="Passwords do not match"
        )

    users = require_collection(users_collection, "users")

    # Check existing email
    existing_user = users.find_one({
        "email": user_data.email
    })

    if existing_user:

        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Create user
    new_user = {
        "name": user_data.name,
        "email": user_data.email,
        "password": hash_password(
            user_data.password
        )
    }

    # Save user
    result = users.insert_one(
        new_user
    )

    return {
        "message": "Registration successful",
        "user_id": str(result.inserted_id),
        "name": user_data.name,
        "email": user_data.email
    }


# ==========================================
# LOGIN
# ==========================================

@app.post("/login")
def login(user_data: UserLogin):

    users = require_collection(users_collection, "users")

    # Find user
    user = users.find_one({
        "email": user_data.email
    })

    if not user:

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Verify password
    if not verify_password(
        user_data.password,
        user["password"]
    ):

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Create JWT
    access_token = create_access_token(
        str(user["_id"])
    )

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "name": user["name"],
            "email": user["email"]
        }
    }


# ==========================================
# CREATE / UPDATE STUDENT PROFILE
# ==========================================

@app.post("/profile")
def create_profile(
    profile_data: StudentProfileCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    token = credentials.credentials

    # Get user ID
    try:

        user_id = get_user_id_from_token(
            token
        )

    except Exception:

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    # Validate ObjectId
    try:

        object_id = ObjectId(
            user_id
        )

    except Exception:

        raise HTTPException(
            status_code=401,
            detail="Invalid user ID"
        )

    users = require_collection(users_collection, "users")
    profiles = require_collection(profiles_collection, "profiles")

    # Check user
    user = users.find_one({
        "_id": object_id
    })

    if not user:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    # Profile
    profile = {
        "user_id": user_id,
        "course": profile_data.course,
        "branch": profile_data.branch,
        "passout_year": profile_data.passout_year,
        "skills": profile_data.skills,
        "career_goal": profile_data.career_goal
    }

    # Check existing profile
    existing_profile = profiles.find_one({
        "user_id": user_id
    })

    # Update
    if existing_profile:

        profiles.update_one(
            {
                "user_id": user_id
            },
            {
                "$set": profile
            }
        )

        return {
            "message": "Profile updated successfully",
            "profile": profile
        }

    # Create
    profiles.insert_one(
        profile
    )

    return {
        "message": "Profile created successfully",
        "profile": profile
    }


# ==========================================
# GET MY PROFILE
# ==========================================

@app.get("/profile")
def get_profile(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):

    token = credentials.credentials

    # Decode token
    try:

        user_id = get_user_id_from_token(
            token
        )

    except Exception:

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    profiles = require_collection(profiles_collection, "profiles")

    # Find profile
    profile = profiles.find_one({
        "user_id": user_id
    })

    if not profile:

        raise HTTPException(
            status_code=404,
            detail="Profile not found"
        )

    # Convert ObjectId
    serialize_mongodb_document(
        profile
    )

    return profile


# ==========================================
# GET ALL JOBS
# ==========================================

@app.get("/jobs")
def get_jobs():
    return get_opportunity_list(jobs_collection, "job")


# ==========================================
# GET SINGLE JOB
# ==========================================

@app.get("/jobs/{job_id}")
def get_job(
    job_id: str
):

    # Validate ID
    try:

        object_id = ObjectId(
            job_id
        )

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Invalid job ID"
        )

    jobs = require_collection(jobs_collection, "jobs")

    # Find job
    job = jobs.find_one({
        "_id": object_id
    })

    if not job:

        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    serialize_mongodb_document(
        job
    )

    return job


# ==========================================
# GET ALL INTERNSHIPS
# ==========================================

@app.get("/internships")
def get_internships():
    return get_opportunity_list(internships_collection, "internship")


@app.post("/opportunities/user", status_code=201)
def create_user_opportunity(
    opportunity: UserOpportunityCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    try:
        user_id = get_user_id_from_token(credentials.credentials)
        user_object_id = ObjectId(user_id)
    except Exception as exc:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
        ) from exc

    users = require_collection(users_collection, "users")
    user = users.find_one({"_id": user_object_id})
    if not user:
        raise HTTPException(status_code=401, detail="User account was not found")

    opportunity_data = opportunity.model_dump(mode="json")
    opportunity_data["company"] = opportunity_data["company"].strip()
    opportunity_data["role"] = opportunity_data["role"].strip()
    opportunity_data["description"] = opportunity_data["description"].strip()
    opportunity_data["location"] = opportunity_data["location"].strip()
    opportunity_data["qualification"] = opportunity_data["qualification"].strip()
    opportunity_data["passing_year"] = [
        year.strip() for year in opportunity_data["passing_year"] if year.strip()
    ]
    opportunity_data["skills"] = [
        skill.strip() for skill in opportunity_data["skills"] if skill.strip()
    ]
    opportunity_data["source"] = "CareerMate community"
    opportunity_data["submitted_by"] = user_id

    opportunity_type = opportunity_data["type"]
    collection = require_collection(
        jobs_collection if opportunity_type == "job" else internships_collection,
        "jobs" if opportunity_type == "job" else "internships",
    )
    if collection.find_one({"apply_url": opportunity_data["apply_url"]}):
        raise HTTPException(
            status_code=409,
            detail="This application link has already been shared",
        )

    result = collection.insert_one(opportunity_data)
    return {
        "message": "Job shared successfully" if opportunity_type == "job"
        else "Internship shared successfully",
        "opportunity_id": str(result.inserted_id),
        "type": opportunity_type,
    }


# ==========================================
# GET SINGLE INTERNSHIP
# ==========================================

@app.get("/internships/{internship_id}")
def get_internship(
    internship_id: str
):

    # Validate ID
    try:

        object_id = ObjectId(
            internship_id
        )

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Invalid internship ID"
        )

    internships = require_collection(internships_collection, "internships")

    # Find internship
    internship = internships.find_one({
        "_id": object_id
    })

    if not internship:

        raise HTTPException(
            status_code=404,
            detail="Internship not found"
        )

    serialize_mongodb_document(
        internship
    )

    return internship


# ==========================================
# ADMIN - ADD OPPORTUNITY
# ==========================================

@app.post("/admin/opportunities")
def add_opportunity(
    opportunity: OpportunityCreate
):

    opportunity_data = opportunity.model_dump()

    opportunity_type = (
        opportunity_data
        .get("type", "")
        .lower()
        .strip()
    )

    jobs = require_collection(jobs_collection, "jobs")
    internships = require_collection(internships_collection, "internships")

    # ==========================================
    # SAVE JOB
    # ==========================================

    if opportunity_type == "job":

        result = jobs.insert_one(
            opportunity_data
        )

        return {
            "message": "Job added successfully",
            "opportunity_id": str(
                result.inserted_id
            ),
            "type": "job"
        }

    # ==========================================
    # SAVE INTERNSHIP
    # ==========================================

    if opportunity_type == "internship":

        result = internships.insert_one(
            opportunity_data
        )

        return {
            "message": "Internship added successfully",
            "opportunity_id": str(
                result.inserted_id
            ),
            "type": "internship"
        }

    # ==========================================
    # INVALID TYPE
    # ==========================================

    raise HTTPException(
        status_code=400,
        detail="Type must be either 'job' or 'internship'"
    )


# ==========================================
# AI CAREER MENTOR
# ==========================================

@app.post("/ai-mentor")
def ai_mentor(
    request: MentorRequest,
    credentials: HTTPAuthorizationCredentials | None = Depends(optional_mentor_security),
):
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    student_profile = None
    if credentials:
        try:
            user_id = get_user_id_from_token(credentials.credentials)
        except Exception as exc:
            raise HTTPException(
                status_code=401,
                detail="Your login session has expired. Please sign in again.",
            ) from exc

        if profiles_collection is not None:
            try:
                student_profile = profiles_collection.find_one(
                    {"user_id": user_id},
                    {"_id": 0, "course": 1, "branch": 1, "passout_year": 1,
                     "skills": 1, "career_goal": 1},
                )
            except Exception:
                logger.exception("Could not load a student profile for AI mentor")

    conversation_history = [
        turn.model_dump() for turn in request.history
    ]

    if request.stream:
        def stream_response():
            try:
                for text in stream_ai_mentor(
                    request.message,
                    student_profile=student_profile,
                    conversation_history=conversation_history,
                    language=request.language,
                ):
                    yield f"data: {json.dumps({'text': text}, ensure_ascii=False)}\n\n"
                yield 'data: {"done":true}\n\n'
            except Exception as exc:
                logger.exception("AI mentor streaming request failed")
                if "GEMINI_API_KEY is missing" in str(exc):
                    detail = "AI Mentor is not configured. Add GEMINI_API_KEY to backend/.env."
                elif "timeout" in str(exc).lower():
                    detail = "AI Mentor took too long to respond. Please try again."
                elif "503" in str(exc) or "high demand" in str(exc).lower():
                    detail = "The AI service is busy right now. Please try again shortly."
                elif "429" in str(exc):
                    detail = "The AI service has reached its request limit. Please wait a moment and retry."
                else:
                    detail = "AI Mentor is temporarily unavailable. Please try again shortly."
                yield f"data: {json.dumps({'error': detail})}\n\n"

        return StreamingResponse(
            stream_response(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",
            },
        )

    try:
        answer = ask_ai_mentor(
            request.message,
            student_profile=student_profile,
            conversation_history=conversation_history,
            language=request.language,
        )

        return {
            "success": True,
            "answer": answer
        }
    except Exception as exc:
        logger.exception("AI mentor request failed")
        if "GEMINI_API_KEY is missing" in str(exc):
            detail = "AI Mentor is not configured. Add GEMINI_API_KEY to backend/.env."
        else:
            detail = "AI Mentor is temporarily unavailable. Please try again shortly."
        raise HTTPException(status_code=503, detail=detail) from exc
    
# ==========================================
# AI RESUME ANALYZER
# ==========================================

RESUME_SKILLS = [
    "python", "java", "javascript", "typescript",
    "sql", "mongodb", "mysql", "postgresql",
    "fastapi", "django", "flask", "node.js",
    "react", "express", "html", "css",
    "machine learning", "deep learning",
    "data analysis", "data science",
    "pandas", "numpy", "scikit-learn",
    "tensorflow", "pytorch", "power bi",
    "excel", "git", "github", "rest api",
    "docker", "aws", "communication",
    "problem solving", "data structures",
    "algorithms", "dbms", "oop"
]


@app.post("/resume/analyze")
def analyze_resume(
    file: UploadFile = File(...),
    job_description: str = Form(""),
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    # Validate the existing CareerMate login token.
    try:
        user_id = get_user_id_from_token(credentials.credentials)
        if not user_id:
            raise ValueError("Invalid token")
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired login token"
        )

    # Validate uploaded file.
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file"
        )

    content = file.file.read(5 * 1024 * 1024 + 1)

    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File must be 5 MB or smaller"
        )

    try:
        reader = PdfReader(BytesIO(content))

        if reader.is_encrypted:
            raise HTTPException(
                status_code=400,
                detail="Password-protected PDFs are not supported"
            )

        if len(reader.pages) > 30:
            raise HTTPException(
                status_code=400,
                detail="Resume PDF cannot exceed 30 pages"
            )

        resume_text = "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        ).lower()

    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read this PDF. Please try another PDF."
        )

    if not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found. Scanned PDFs need OCR."
        )

    def contains_keyword(text, keyword):
        pattern = (
            r"(?<![a-z0-9+#.])"
            + re.escape(keyword.lower())
            + r"(?![a-z0-9+#.])"
        )
        return re.search(pattern, text) is not None

    detected_skills = [
        skill for skill in RESUME_SKILLS
        if contains_keyword(resume_text, skill)
    ]

    # Compare against the job description when provided.
    job_text = job_description.lower().strip()

    if job_text:
        target_keywords = [
            skill for skill in RESUME_SKILLS
            if contains_keyword(job_text, skill)
        ]

        matched_keywords = [
            skill for skill in target_keywords
            if skill in detected_skills
        ]

        missing_keywords = [
            skill for skill in target_keywords
            if skill not in detected_skills
        ]

        ats_score = (
            round(len(matched_keywords) / len(target_keywords) * 100)
            if target_keywords else 0
        )
    else:
        matched_keywords = []
        missing_keywords = []
        ats_score = 0

    suggestions = []

    if not job_text:
        suggestions.append(
            "Paste a target job description for a meaningful keyword comparison."
        )

    if missing_keywords:
        suggestions.append(
            "Review missing keywords and add relevant skills only when you genuinely have them."
        )

    if len(resume_text.split()) < 150:
        suggestions.append(
            "Your resume text is short. Consider adding relevant projects, experience and achievements."
        )

    if not suggestions:
        suggestions.append(
            "Review your resume for measurable achievements, clear project descriptions and consistent formatting."
        )

    return {
        "success": True,
        "filename": file.filename,
        "ats_score": ats_score,
        "detected_skills": detected_skills,
        "matched_keywords": matched_keywords,
        "missing_keywords": missing_keywords,
        "suggestions": suggestions,
        "score_note": (
            "Estimated keyword overlap only; not an official ATS score "
            "or a prediction of hiring success."
        )
    }


app.mount(
    "/",
    StaticFiles(directory=Path(__file__).parent / "frontend"),
    name="frontend"
)
