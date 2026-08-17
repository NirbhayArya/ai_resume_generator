export interface PersonalInfo {
  full_name?: string;
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  portfolio?: string;
  title?: string;
  headline?: string;
  [key: string]: unknown;
}

export interface ResumeFormat {
  personal_info: PersonalInfo | Record<string, unknown>;
  summary: string;
  experience: (string | Record<string, unknown>)[];
  education: (string | Record<string, unknown>)[];
  projects: (string | Record<string, unknown>)[];
  skills: (string | Record<string, unknown>)[];
  certifications: (string | Record<string, unknown>)[];
  [key: string]: unknown;
}

export interface BuildResumeResponse {
  size: number;
  text: string;
  resume: ResumeFormat;
  resume_id: number;
  title: string;
}

export interface RewriteResumeResponse {
  resume_json: ResumeFormat;
  resume_id: number;
  title: string;
  source_resume_id: number;
}

export interface ResumeListItem {
  id: number;
  title: string;
  is_primary?: boolean;
}

export interface ResumeListResponse {
  resumes: ResumeListItem[];
}

export interface ResumeResponse {
  id: number;
  title: string;
  resume: ResumeFormat;
  is_primary?: boolean;
}

export interface MakePrimaryResumeResponse {
  id: number;
  title: string;
  message?: string;
}
