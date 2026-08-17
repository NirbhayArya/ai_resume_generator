# ResumeAI

**ResumeAI** is an AI-powered resume builder and tailoring system that helps job seekers create **ATS-friendly, job-specific resumes** from their existing resume.

Instead of manually rewriting a resume for every job application, ResumeAI analyzes the candidate's existing resume and a target job description, then generates a tailored version that emphasizes relevant skills and experience **without fabricating qualifications**.

---

## Problem Statement

Job seekers often use the same resume when applying to different positions, even though each job description emphasizes different skills, technologies, responsibilities, and qualifications.

Manually tailoring a resume for every application is time-consuming and difficult, especially when trying to make the resume ATS-friendly while maintaining factual accuracy.

ResumeAI solves this problem by automatically analyzing a candidate's existing resume and a target job description, then rewriting the resume to better align with the job requirements.

The system treats the candidate's existing resume as the **source of truth** and prevents the AI from adding unsupported skills, experience, projects, certifications, or achievements.

---

## How It Works

```text
                Candidate Resume
                       │
                       ▼
                PDF Text Extraction
                       │
                       ▼
                AI Resume Parser
                       │
                       ▼
              Structured Resume JSON
                       │
                       ▼
                  PostgreSQL
                       │
                       │
        ┌──────────────┘
        │
        ▼
   Job Description
        │
        ▼
   AI Resume Rewriter
        │
        ▼
 Job-Specific ATS Resume
        │
        ▼
   New Resume Version
```

The original resume is never overwritten when creating a tailored version.

---

## Key Features

* 📄 **PDF Resume Import** — Upload an existing resume in PDF format.
* 🤖 **AI Resume Parsing** — Convert unstructured resume text into structured resume data.
* 🎯 **Job-Specific Resume Rewriting** — Tailor a resume according to a target job description.
* 🛡️ **Hallucination Prevention** — The AI cannot treat job requirements as candidate qualifications.
* 📊 **ATS-Friendly Content** — Improve wording, keyword relevance, and organization for ATS readability.
* 🗂️ **Resume Versioning** — Keep original and rewritten resumes separately.
* ⭐ **Primary Resume** — Select one resume as the default source for rewriting.
* 🔐 **JWT Authentication** — Secure user accounts and protected endpoints.
* 👤 **User-Owned Resumes** — Users can only access their own resumes.
* 🗄️ **PostgreSQL Storage** — Persist users and structured resumes.
* 🧩 **Modular AI Architecture** — AI providers can be replaced without rewriting the application.

---

## The Core AI Principle

The most important rule in ResumeAI is:

> **The candidate's resume is the source of truth. The job description determines relevance, not qualification.**

For example, suppose the candidate's resume contains:

```text
Python
FastAPI
PostgreSQL
Docker
```

And the job description requires:

```text
Python
FastAPI
PostgreSQL
AWS
Kubernetes
```

The AI can emphasize:

```text
Python
FastAPI
PostgreSQL
Docker
```

But it must **not** add:

```text
AWS
Kubernetes
```

unless those technologies are already supported by the candidate's original resume.

This prevents the system from generating misleading or fabricated resumes.

---

## Resume Rewriting

When a user provides a job description, ResumeAI:

1. Retrieves the user's primary resume.
2. Analyzes the job description.
3. Identifies relevant requirements and keywords.
4. Compares them with the candidate's existing qualifications.
5. Emphasizes relevant existing experience and skills.
6. Improves wording and bullet points.
7. Rewrites the professional summary when appropriate.
8. Reorganizes relevant skills and projects.
9. Validates the generated structured resume.
10. Saves the result as a new resume version.

The original resume remains unchanged.

```text
Original Resume
      │
      ├───────────────┐
      │               │
      ▼               ▼
Candidate Data    Job Description
      │               │
      └───────┬───────┘
              ▼
       Resume Rewriter
              │
              ▼
      Tailored Resume
              │
              ▼
       New Resume Record
```

---

## Tech Stack

### Backend

* Python
* FastAPI
* SQLAlchemy
* Pydantic
* PostgreSQL
* Alembic
* JWT / OAuth2
* bcrypt

### AI

* LLM-based resume parsing
* LLM-based resume rewriting
* Structured AI output using Pydantic validation

### Document Processing

* PDF text extraction
* Text cleaning and preprocessing

---

## Project Architecture

```text
app/
│
├── main.py
│
├── core/
│   ├── config.py
│   ├── security.py
│   └── dependencies.py
│
├── database/
│   ├── database.py
│   └── models/
│       ├── user.py
│       └── resume.py
│
├── schemas/
│   ├── user.py
│   ├── auth.py
│   └── resume.py
│
├── repositories/
│   ├── user_repository.py
│   └── resume_repository.py
│
├── services/
│   ├── auth_service.py
│   ├── resume_service.py
│   ├── pdf_service.py
│   │
│   └── ai/
│       ├── base.py
│       ├── resume_parser.py
│       └── resume_rewriter.py
│
├── routes/
│   ├── auth.py
│   └── resume.py
│
├── prompts/
│   ├── resume_parser.txt
│   └── resume_rewriter.txt
│
├── utils/
│   └── text_cleaner.py
│
├── tests/
│   ├── test_auth.py
│   ├── test_resume.py
│   └── test_services.py
│
├── alembic.ini
├── .env.example
└── README.md
```

The backend follows a layered architecture:

```text
Routes
   ↓
Services
   ↓
Repositories
   ↓
Database
```

AI functionality is isolated in its own service layer:

```text
Resume Service
      ↓
AI Resume Service
      ↓
LLM Provider
```

This makes the AI layer easier to replace or extend.

---

## Resume Data Structure

ResumeAI stores resumes in a structured format:

```json
{
  "personal_info": {},
  "summary": "Professional summary...",
  "experience": [],
  "education": [],
  "projects": [],
  "skills": [],
  "certifications": []
}
```

This structured representation allows the frontend to render resumes consistently and makes AI-based rewriting easier.

---

## API Endpoints

### Authentication

| Method | Endpoint             | Description                   |
| ------ | -------------------- | ----------------------------- |
| `POST` | `/auth/register`     | Register a new user           |
| `POST` | `/auth/token`        | Login and obtain access token |
| `GET`  | `/auth/verify-token` | Verify authenticated user     |

### Resume

| Method  | Endpoint                      | Description                                    |
| ------- | ----------------------------- | ---------------------------------------------- |
| `POST`  | `/resume/build`               | Upload and parse a resume                      |
| `POST`  | `/resume/rewrite`             | Tailor the primary resume to a job description |
| `GET`   | `/resume/`                    | Get user's resumes                             |
| `GET`   | `/resume/{resume_id}`         | Get a specific resume                          |
| `PATCH` | `/resume/{resume_id}/primary` | Make a resume primary                          |

Interactive API documentation is available through FastAPI's Swagger UI:

```text
http://localhost:8000/docs
```

---

## Authentication Flow

ResumeAI uses OAuth2 password authentication with JWT tokens.

```text
Register
   ↓
Username + Password
   ↓
Password Hashing
   ↓
PostgreSQL
```

For authentication:

```text
Username + Password
        ↓
     Login
        ↓
   JWT Access Token
        ↓
Authorization: Bearer <token>
        ↓
Protected API
```

Passwords are never stored in plaintext.

---

## Database Model

The main relationship is:

```text
User
 │
 │ 1
 │
 │ N
 ▼
Resume
```

A user can have multiple resumes.

Each resume contains:

* Resume ID
* Title
* User ID
* Structured resume JSON
* Primary status
* Creation timestamp
* Update timestamp

When a resume is rewritten, a new resume record is created rather than modifying the original.

This allows users to maintain multiple versions for different job applications.

---

## Example Workflow

### 1. Register

```http
POST /auth/register
```

```json
{
  "username": "nirbhay",
  "password": "********"
}
```

### 2. Login

```http
POST /auth/token
```

Receive a JWT access token.

### 3. Upload Resume

```http
POST /resume/build?title=My%20Resume
```

Upload:

```text
resume.pdf
```

The backend extracts the text and converts it into structured resume data.

### 4. Provide Job Description

```http
POST /resume/rewrite
```

Example job description:

```text
We are looking for a Backend Developer with experience
in Python, FastAPI, PostgreSQL, Docker and REST APIs.
```

### 5. Generate Tailored Resume

ResumeAI analyzes the job description against the candidate's existing resume and generates a new tailored resume.

```text
Original Resume
       +
Job Description
       ↓
ResumeAI
       ↓
Tailored Resume
```

The original resume remains available.

---

## Environment Variables

Create a `.env` file based on `.env.example`.

Example:

```env
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/resumeforge

SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

LLM_API_KEY=your-api-key
LLM_MODEL=your-model
```

Never commit `.env` or API keys to version control.

---

## Installation

Clone the repository:

```bash
git clone https://github.com/NirbhayArya/ai_resume_generator.git
cd backend
```

Create the virtual environment and install dependencies using your preferred Python environment/package manager.

For example, if using `uv`:

```bash
uv sync
```

Activate the environment if required by your setup.

Create the environment file:

```bash
cp .env.example .env
```

Configure your PostgreSQL database and environment variables.

---

## Database Migration

Run the Alembic migrations:

```bash
uv run alembic upgrade head
```

To create a new migration after modifying database models:

```bash
uv run alembic revision --autogenerate -m "your migration message"
```

Then apply it:

```bash
uv run alembic upgrade head
```

---

## Running the Application

Start the FastAPI server:

```bash
uv run main.py
```

The API will be available at:

```text
http://localhost:8000
```

Swagger documentation:

```text
http://localhost:8000/docs
```

ReDoc:

```text
http://localhost:8000/redoc
```

---

## Security Considerations

ResumeAI implements several security practices:

* JWT-based authentication
* Secure password hashing
* User ownership validation
* Protected resume endpoints
* PDF file validation
* File size restrictions
* Environment-based secrets
* Pydantic request/response validation
* SQLAlchemy parameterized database operations
* No plaintext password storage
* No exposure of internal stack traces

Users cannot access resumes belonging to other users.

---

## AI Safety & Accuracy

Because resumes are professional documents, fabricated information can seriously mislead employers.

ResumeAI therefore follows strict AI generation rules:

### Allowed

* Rewriting existing experience
* Improving grammar
* Improving clarity
* Reordering relevant skills
* Highlighting existing technologies
* Improving bullet points
* Improving the professional summary
* Aligning existing experience with job requirements

### Not Allowed

* Inventing experience
* Inventing skills
* Inventing projects
* Inventing certifications
* Inventing education
* Inventing companies
* Inventing achievements
* Inventing performance metrics
* Adding technologies solely because they appear in a job description

The AI-generated output is also validated using structured schemas before being stored.

---

## Testing

Run the test suite with:

```bash
uv run pytest
```

Tests should cover:

* User registration
* Authentication
* JWT validation
* Resume upload
* PDF validation
* Resume parsing
* Resume rewriting
* Resume ownership
* Primary resume selection
* Resume versioning
* Invalid requests
* AI failures

LLM calls should be mocked during automated tests.

---

## Future Improvements

Potential future features include:

* Resume templates
* Resume PDF generation
* ATS compatibility scoring
* Job description keyword analysis
* Resume-to-JD match score
* Missing-skill detection
* Multiple AI model providers
* Resume editing through a web interface
* Resume history and version comparison
* Job application tracking
* LinkedIn profile import
* DOCX support
* Cover letter generation
* AI-powered interview preparation
* Resume analytics

---

## Project Goal

ResumeAI is designed around a simple principle:

> **Don't create a better candidate. Create a better representation of the candidate for the job.**

The goal is not to make candidates appear qualified for jobs they are not qualified for.

The goal is to make sure their **real skills, experience, projects, and achievements are presented as effectively and relevantly as possible** for each opportunity.

---

## License

Add your preferred license here.
