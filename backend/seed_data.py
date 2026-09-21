import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, Base, engine
from app.core.security import get_password_hash
from app.models.user import User
from app.models.profile import CandidateProfile
from app.models.resume import Resume, ResumeParsedData
from app.models.job import Job, JobSkill
from app.models.application import Application, MatchResult

def seed():
    print("🌱 Seeding database with realistic initial data...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # 1. Create Users
        # Candidate 1: Fullstack React & Node Engineer
        cand1 = User(
            email="candidate@careermatch.ai",
            hashed_password=get_password_hash("Candidate123!"),
            full_name="Alex Morgan",
            role="candidate",
            is_active=True
        )
        # Candidate 2: Python Data & ML Engineer
        cand2 = User(
            email="data.science@careermatch.ai",
            hashed_password=get_password_hash("Candidate123!"),
            full_name="Dr. Priya Sharma",
            role="candidate",
            is_active=True
        )
        # Recruiter 1: Tech Recruiter
        recruiter = User(
            email="recruiter@careermatch.ai",
            hashed_password=get_password_hash("Recruiter123!"),
            full_name="Sarah Jenkins",
            role="recruiter",
            is_active=True
        )

        db.add_all([cand1, cand2, recruiter])
        db.commit()
        db.refresh(cand1)
        db.refresh(cand2)
        db.refresh(recruiter)

        # 2. Candidate Profiles
        prof1 = CandidateProfile(
            user_id=cand1.id,
            phone="+1 (555) 234-5678",
            location="San Francisco, CA (Remote)",
            headline="Full Stack Software Engineer | React, TypeScript, FastAPI",
            summary="Passionate software engineer with 3+ years experience designing scalable web apps and RESTful microservices.",
            github_url="https://github.com/alexmorgan-dev",
            linkedin_url="https://linkedin.com/in/alexmorgan-dev",
            experience_years=3.5,
            education_level="Master of Computer Applications (MCA)"
        )
        prof2 = CandidateProfile(
            user_id=cand2.id,
            phone="+1 (555) 987-6543",
            location="New York, NY",
            headline="AI/ML Engineer & Data Scientist | Python, Scikit-Learn, PyTorch",
            summary="Specialist in Natural Language Processing and predictive modeling with 4+ years applied research experience.",
            github_url="https://github.com/priyasharma-ai",
            linkedin_url="https://linkedin.com/in/priyasharma-ai",
            experience_years=4.2,
            education_level="M.Tech in Artificial Intelligence"
        )
        db.add_all([prof1, prof2])
        db.commit()

        # 3. Parsed Resumes
        res1 = Resume(
            user_id=cand1.id,
            filename="Alex_Morgan_FullStack_Resume.pdf",
            file_path="uploads/resumes/sample_alex.pdf",
            file_size=142500,
            mime_type="application/pdf",
            status="processed"
        )
        db.add(res1)
        db.commit()
        db.refresh(res1)

        parsed1 = ResumeParsedData(
            resume_id=res1.id,
            raw_text="Alex Morgan. Full Stack Developer. Skills: React, TypeScript, JavaScript, Python, FastAPI, Node.js, PostgreSQL, Docker, Tailwind CSS, Git.",
            extracted_skills=["React", "TypeScript", "JavaScript", "Python", "FastAPI", "Node.js", "PostgreSQL", "Docker", "Tailwind CSS", "Git"],
            extracted_education=[
                {"degree": "Master of Computer Applications", "institution": "State University", "year": "2023"},
                {"degree": "Bachelor of Computer Science", "institution": "Tech College", "year": "2021"}
            ],
            extracted_experience=[
                {"role": "Full Stack Developer", "company": "CloudWave Systems", "duration": "2023 - Present", "description": "Built reactive UIs in React and microservices in FastAPI."},
                {"role": "Frontend Intern", "company": "PixelCraft Studios", "duration": "2022 - 2023", "description": "Developed components using TypeScript and Tailwind."}
            ],
            contact_info={"email": "candidate@careermatch.ai", "phone": "+1 555 234-5678", "github": "github.com/alexmorgan-dev", "linkedin": "linkedin.com/in/alexmorgan-dev"}
        )
        db.add(parsed1)

        # 4. Jobs & Skills
        job1 = Job(
            recruiter_id=recruiter.id,
            title="Senior Full Stack React / Python Developer",
            company="Nexis Cloud Technologies",
            description="We are seeking an experienced Full Stack Developer to build high-throughput microservices in FastAPI and dynamic interfaces with React & TypeScript. You will collaborate on cloud deployments using Docker.",
            location="Remote",
            employment_type="Full-time",
            salary_range="$120,000 - $145,000",
            min_experience_years=2.5,
            max_experience_years=5.0,
            education_required="Bachelor's or Master's in Computer Science / MCA",
            status="active"
        )
        job2 = Job(
            recruiter_id=recruiter.id,
            title="Lead Frontend Engineer (React & TypeScript)",
            company="Starlight Digital",
            description="Looking for a frontend specialist with extensive React, TypeScript, Next.js, and modern CSS architecture experience.",
            location="San Francisco, CA",
            employment_type="Full-time",
            salary_range="$135,000 - $160,000",
            min_experience_years=3.0,
            education_required="Bachelor's Degree",
            status="active"
        )
        job3 = Job(
            recruiter_id=recruiter.id,
            title="Machine Learning & NLP Engineer",
            company="Acuity Intelligence",
            description="Exciting opportunity to build NLP pipelines, semantic search models, and recommendation algorithms using Python, Scikit-Learn, and PyTorch.",
            location="New York, NY (Hybrid)",
            employment_type="Full-time",
            salary_range="$130,000 - $155,000",
            min_experience_years=3.0,
            education_required="Master's or PhD in AI/CS",
            status="active"
        )
        job4 = Job(
            recruiter_id=recruiter.id,
            title="Junior DevOps & Cloud Specialist",
            company="CyberGrid Infrastructure",
            description="Join our infrastructure team maintaining AWS cloud environments, Kubernetes clusters, CI/CD pipelines, and Linux servers.",
            location="Remote",
            employment_type="Full-time",
            salary_range="$90,000 - $110,000",
            min_experience_years=1.0,
            status="active"
        )

        db.add_all([job1, job2, job3, job4])
        db.commit()
        db.refresh(job1)
        db.refresh(job2)
        db.refresh(job3)
        db.refresh(job4)

        # Job 1 Skills
        db.add_all([
            JobSkill(job_id=job1.id, skill_name="React", is_required=True),
            JobSkill(job_id=job1.id, skill_name="TypeScript", is_required=True),
            JobSkill(job_id=job1.id, skill_name="Python", is_required=True),
            JobSkill(job_id=job1.id, skill_name="FastAPI", is_required=True),
            JobSkill(job_id=job1.id, skill_name="PostgreSQL", is_required=False),
            JobSkill(job_id=job1.id, skill_name="Docker", is_required=False),
        ])

        # Job 2 Skills
        db.add_all([
            JobSkill(job_id=job2.id, skill_name="React", is_required=True),
            JobSkill(job_id=job2.id, skill_name="TypeScript", is_required=True),
            JobSkill(job_id=job2.id, skill_name="Tailwind CSS", is_required=True),
            JobSkill(job_id=job2.id, skill_name="Next.js", is_required=False),
            JobSkill(job_id=job2.id, skill_name="Redux", is_required=False),
        ])

        # Job 3 Skills
        db.add_all([
            JobSkill(job_id=job3.id, skill_name="Python", is_required=True),
            JobSkill(job_id=job3.id, skill_name="Machine Learning", is_required=True),
            JobSkill(job_id=job3.id, skill_name="Natural Language Processing", is_required=True),
            JobSkill(job_id=job3.id, skill_name="Scikit-Learn", is_required=False),
            JobSkill(job_id=job3.id, skill_name="PyTorch", is_required=False),
        ])

        # Job 4 Skills
        db.add_all([
            JobSkill(job_id=job4.id, skill_name="Docker", is_required=True),
            JobSkill(job_id=job4.id, skill_name="Kubernetes", is_required=True),
            JobSkill(job_id=job4.id, skill_name="AWS", is_required=True),
            JobSkill(job_id=job4.id, skill_name="CI/CD", is_required=False),
            JobSkill(job_id=job4.id, skill_name="Linux", is_required=False),
        ])
        db.commit()

        # 5. Seed Applications
        app1 = Application(
            job_id=job1.id,
            candidate_id=cand1.id,
            resume_id=res1.id,
            status="shortlisted",
            cover_note="I have strong experience with React and FastAPI microservices.",
            recruiter_notes="Candidate has 92% match score. Scheduled for technical round."
        )
        db.add(app1)
        db.commit()
        db.refresh(app1)

        match1 = MatchResult(
            application_id=app1.id,
            overall_match_score=92.5,
            skill_score=100.0,
            experience_score=100.0,
            semantic_score=81.2,
            matched_skills=[
                {"name": "React", "category": "Frontend", "is_required": True},
                {"name": "TypeScript", "category": "Frontend", "is_required": True},
                {"name": "Python", "category": "Backend", "is_required": True},
                {"name": "FastAPI", "category": "Backend", "is_required": True},
                {"name": "PostgreSQL", "category": "Database", "is_required": False},
                {"name": "Docker", "category": "DevOps", "is_required": False}
            ],
            missing_skills=[],
            explanation="Strong fit: matches all 4/4 mandatory technical skills and 2/2 preferred skills. Experience criteria satisfied."
        )
        db.add(match1)
        db.commit()

        print("✅ Database seeding complete! Ready for demo.")

    finally:
        db.close()

if __name__ == "__main__":
    seed()
