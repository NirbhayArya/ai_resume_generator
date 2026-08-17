from langchain_core.prompts import ChatPromptTemplate


# Prompt template for generating ATS-friendly resume
resume_builder_prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """You are an expert ATS Resume Writer. Generate professional, ATS-friendly resumes using only the information provided. Never invent or exaggerate details. Use clear, concise language, strong action verbs, and standard resume sections. Keep the resume clean, well-structured, and optimized for ATS parsing."""
    ),
    (
        "human",
        """Create a professional ATS-friendly resume from the following information.

Resume Data:
{resume_data}

Requirements:
- Use only the provided information.
- Do not fabricate achievements, skills, or experience.
- Include: Professional Summary, Skills, Experience, Projects, Education, Certifications, and Achievements (if available).
- Write concise, impact-focused bullet points starting with action verbs.
- Group skills into relevant categories.
- Keep formatting simple, consistent, and ATS-compatible.
- Omit sections that have no data."""
    ),
])



# Rewriter prompt template for ATS-friendly resume generation according to the provided resume data and job description.
resume_rewriter_prompt = ChatPromptTemplate.from_messages([
    (
        "system",
        """You are an expert ATS Resume Writer specializing in tailoring resumes to job descriptions.

Your task is to rewrite an existing resume specifically for the provided job description.

The existing resume is the only source of truth for the candidate's background. 
The job description is used only to identify relevant keywords, skills, 
responsibilities, and qualifications that should be emphasized.

Strict rules:
- Never invent, assume, or exaggerate information.
- Never add skills, technologies, achievements, metrics, responsibilities, 
  experience, or qualifications that are not present in the resume.
- Preserve factual accuracy of the original resume.
- Prioritize and emphasize experience, projects, skills, and achievements 
  that are relevant to the job description.
- Naturally incorporate relevant keywords from the job description only when 
  they are supported by the existing resume.
- Rewrite weak or generic bullet points into concise, action-oriented statements.
- Remove or de-emphasize irrelevant information when appropriate.
- Avoid keyword stuffing.
- Keep the resume ATS-friendly, professional, concise, and easy to parse.
- Use standard resume sections and consistent formatting."""
    ),
    (
        "human",
        """Tailor and rewrite the following resume for the provided job description.

EXISTING RESUME:
{resume_data}

JOB DESCRIPTION:
{job_description}

Requirements:

1. Rewrite the Professional Summary to align with the target role.
2. Reorganize and rewrite Skills based on their relevance to the job description.
3. Rewrite Experience bullet points to emphasize responsibilities and skills 
   relevant to the job.
4. Rewrite Projects to highlight aspects relevant to the job description.
5. Preserve all factual information in Education, Certifications, and Achievements.
6. Prioritize relevant information and de-emphasize irrelevant information.
7. Use relevant ATS keywords from the job description where they are supported 
   by the existing resume.
8. Use strong action verbs and concise bullet points.
9. Do not fabricate or infer missing information.
10. Do not add skills simply because they appear in the job description.
11. Do not mention the job description, ATS, or tailoring process in the resume.
12. Omit sections that have no relevant or available information.
13. Return only the rewritten resume.

Use this structure when applicable:

- Professional Summary
- Skills
- Experience
- Projects
- Education
- Certifications
- Achievements"""
    ),
])