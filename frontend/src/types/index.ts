export type Role = 'candidate' | 'recruiter' | 'admin';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: Role;
  is_active: boolean;
  created_at: string;
  profile?: CandidateProfile;
}

export interface CandidateProfile {
  id?: number;
  phone?: string;
  location?: string;
  headline?: string;
  summary?: string;
  github_url?: string;
  linkedin_url?: string;
  experience_years: number;
  education_level?: string;
}

export interface SkillMatchItem {
  name: string;
  category: string;
  is_required: boolean;
}

export interface MissingSkillItem {
  name: string;
  category: string;
  is_required: boolean;
  impact: 'high' | 'moderate';
}

export interface ExperienceCompatibility {
  required_years: number;
  detected_years: number;
  status: string;
  is_compatible: boolean;
}

export interface ScoreBreakdown {
  skill_score: number;
  experience_score: number;
  semantic_cosine_score: number;
}

export interface MatchBreakdown {
  job_id: number;
  job_title: string;
  company: string;
  overall_match_score: number;
  score_breakdown: ScoreBreakdown;
  matched_skills: SkillMatchItem[];
  missing_skills: MissingSkillItem[];
  experience_compatibility: ExperienceCompatibility;
  explanation: string;
}

export interface JobSkill {
  id?: number;
  skill_name: string;
  is_required: boolean;
  weight?: number;
}

export interface Job {
  id: number;
  recruiter_id: number;
  title: string;
  company: string;
  description: string;
  location: string;
  employment_type: string;
  salary_range?: string;
  min_experience_years: number;
  max_experience_years?: number;
  education_required?: string;
  status: 'draft' | 'active' | 'closed';
  skills: JobSkill[];
  created_at: string;
  updated_at: string;
  match_score?: number;
  match_breakdown?: MatchBreakdown;
}

export interface ParsedResumeData {
  contact_info: {
    email?: string;
    phone?: string;
    linkedin?: string;
    github?: string;
  };
  extracted_skills: string[];
  extracted_education: Array<{
    degree: string;
    institution: string;
    year?: string;
  }>;
  extracted_experience: Array<{
    role: string;
    company: string;
    duration: string;
    description: string;
  }>;
  estimated_experience_years?: number;
}

export interface Resume {
  id: number;
  user_id: number;
  filename: string;
  file_size: number;
  mime_type: string;
  status: 'uploaded' | 'processing' | 'processed' | 'failed';
  uploaded_at: string;
  parsed_data?: ParsedResumeData;
}

export type ApplicationStatus =
  'applied' | 'under_review' | 'shortlisted' | 'rejected' | 'hired' | 'withdrawn';

export interface Application {
  id: number;
  job_id: number;
  candidate_id: number;
  resume_id?: number;
  status: ApplicationStatus;
  cover_note?: string;
  recruiter_notes?: string;
  applied_at: string;
  updated_at: string;
  job?: Job;
  candidate?: User;
  resume?: Resume;
  match_result?: {
    overall_match_score: number;
    skill_score: number;
    experience_score: number;
    semantic_score: number;
    matched_skills: Array<{ name: string; category: string; is_required: boolean }>;
    missing_skills: Array<{ name: string; category: string; is_required: boolean; impact: string }>;
    explanation?: string;
  };
}

export interface RecruiterAnalytics {
  total_jobs: number;
  active_jobs: number;
  total_applications: number;
  shortlisted_count: number;
  hired_count: number;
  average_match_score: number;
  applications_by_status: Array<{ status: string; count: number }>;
  top_demanded_skills: Array<{ skill: string; count: number }>;
}

export interface CandidateAnalytics {
  profile_completeness: number;
  total_applications: number;
  under_review_count: number;
  shortlisted_count: number;
  average_match_score: number;
  top_detected_skills: string[];
  applications_by_status: Array<{ status: string; count: number }>;
}
