import logging
import os

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.server_api import ServerApi

load_dotenv()

logger = logging.getLogger(__name__)

MONGODB_URL = os.getenv("MONGODB_URL")

if not MONGODB_URL:
    logger.warning(
        "MONGODB_URL is missing; MongoDB-backed endpoints will be unavailable until it is set."
    )
    client = None
    db = None
    users_collection = None
    profiles_collection = None
    resumes_collection = None
    ats_collection = None
    jobs_collection = None
    internships_collection = None
    applications_collection = None
    chat_collection = None
else:
    client = MongoClient(
        MONGODB_URL,
        server_api=ServerApi("1")
    )

    try:
        client.admin.command("ping")
        logger.info("MongoDB Atlas connected successfully!")
    except Exception as exc:
        logger.warning("MongoDB connection failed: %s", exc)
        client = None
        db = None
        users_collection = None
        profiles_collection = None
        resumes_collection = None
        ats_collection = None
        jobs_collection = None
        internships_collection = None
        applications_collection = None
        chat_collection = None
    else:
        db = client["CareerMate"]
        users_collection = db["users"]
        profiles_collection = db["student_profiles"]
        resumes_collection = db["resumes"]
        ats_collection = db["ats_results"]
        jobs_collection = db["jobs"]
        internships_collection = db["internships"]
        applications_collection = db["applications"]
        chat_collection = db["chat_history"]

