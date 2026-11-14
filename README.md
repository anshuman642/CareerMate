#  CareerMate - Multi-Agent AI Career Assistant

CareerMate is an AI-powered career assistance platform designed to help students and job seekers manage their career journey from a single platform.

It combines AI-based career guidance, resume analysis, job discovery, internship discovery, and profile management into one application.

## Problem Statement

Students and freshers often face difficulties in:

- Finding suitable jobs and internships
- Understanding whether their resume matches a job
- Getting personalized career guidance
- Identifying missing skills
- Managing their career information in different platforms

CareerMate provides these features through a single AI-powered career platform.

## 💡 Solution

CareerMate acts as a personal AI career assistant that helps users analyze their resumes, understand skill gaps, explore opportunities, and receive personalized career guidance.

## ✨ Key Features

### 🤖 AI Career Mentor
- Personalized career guidance
- Skill and career recommendations
- Interactive AI-based career assistance

### 📄 AI Resume Analyzer
- Upload resume in PDF format
- Extract resume content
- Detect technical and soft skills
- Compare resume skills with job requirements
- Calculate an estimated keyword-match score
- Identify missing skills
- Provide improvement suggestions

### 💼 Job Discovery
- Explore suitable job opportunities
- View job-related information
- Find opportunities according to career interests

### 🎓 Internship Discovery
- Explore internship opportunities
- Find relevant opportunities for students and freshers

### 👤 User Profile
- User registration and login
- Profile management
- JWT-based authentication

### 📊 Career Dashboard
- Centralized career information
- Quick access to jobs, internships, resume analysis and AI mentor

## 🏗️ System Architecture

```text
                    ┌─────────────────────┐
                    │      Frontend       │
                    │ HTML / CSS / JS     │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │      FastAPI        │
                    │     REST APIs       │
                    └───────┬─────┬───────┘
                            │     │
                 ┌──────────┘     └──────────┐
                 ▼                           ▼
        ┌────────────────┐          ┌────────────────┐
        │ MongoDB Atlas  │          │   AI Services  │
        │ User & Career  │          │ Career Mentor  │
        │ Data           │          │ Resume Analysis│
        └────────────────┘          └────────────────┘
```

## 🔄 Resume Analysis Workflow

```text
Resume PDF
    ↓
Text Extraction
    ↓
Skill Detection
    ↓
Job Description Analysis
    ↓
Skill Matching
    ↓
ATS-style Keyword Score
    ↓
Missing Skills
    ↓
Improvement Suggestions
```

## 🛠️ Technology Stack

### Frontend
- HTML5
- CSS3
- JavaScript

### Backend
- Python
- FastAPI
- REST APIs
- JWT Authentication

### Database
- MongoDB Atlas

### AI / Resume Processing
- AI Career Mentor
- PDF Text Extraction
- Resume Skill Detection
- Keyword Matching

### Development Tools
- VS Code
- Git
- GitHub

## 📂 Project Structure

```text
CareerMate/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── auth.py
│   ├── ai_mentor.py
│   ├── models.py
│   ├── requirements.txt
│   │
│   └── frontend/
│       ├── login.html
│       ├── register.html
│       ├── dashboard.html
│       ├── profile.html
│       ├── jobs.html
│       ├── internships.html
│       ├── career-mentor.html
│       ├── resume-upload.html
│       ├── script.js
│       └── style.css
│
├── .gitignore
└── README.md
```

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/anshuman642/CareerMate.git
cd CareerMate
```

### 2. Create virtual environment

```bash
python -m venv .venv
```

### 3. Activate virtual environment

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

### 4. Install dependencies

```bash
pip install -r backend/requirements.txt
```

### 5. Configure environment variables

Create a `.env` file inside the `backend` directory and add your required configuration such as database connection and authentication secrets.

**Never upload your real `.env` file or API keys to GitHub.**

### 6. Start CareerMate Backend

```bash
cd backend
uvicorn main:app --reload --port 8001
```

Backend:

```text
http://127.0.0.1:8001
```

Swagger API documentation:

```text
http://127.0.0.1:8001/docs
```

## 🌐 Frontend

CareerMate frontend is located inside:

```text
backend/frontend/
```

The frontend can be served locally using a static server such as:

```bash
python -m http.server 3000
```

Then open:

```text
http://127.0.0.1:3000
```

## 🔐 Security

CareerMate uses authentication and protected API endpoints for user-specific functionality.

Sensitive configuration such as:

- Database credentials
- JWT secrets
- API keys

should always be stored in environment variables and should not be committed to GitHub.

## 🚀 Future Scope

Planned improvements can include:

- AI-powered job recommendations
- Advanced resume scoring
- Job description vs resume semantic matching
- Personalized learning roadmaps
- Skill-gap based course recommendations
- Interview preparation
- Mock interviews
- Application tracking
- Email/job alerts
- Advanced multi-agent career workflows

## 🎓 Project Information

**Project:** CareerMate - Multi-Agent AI Career Assistant

**Student:** Anshuman Namdev

**Degree:** B.Tech Computer Science & Engineering

**University:** AKS University, Satna

**Graduation:** 2027

## 👨‍💻 Author

**Anshuman Namdev**

GitHub: https://github.com/anshuman642

---

⭐ If you find CareerMate useful, consider giving the repository a star.