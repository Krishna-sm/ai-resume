def test_recruiter_can_post_job(client, recruiter_token):
    job_payload = {
        "title": "Senior Backend Python Developer",
        "company": "FastTech Inc.",
        "description": "Looking for FastAPI and PostgreSQL developer.",
        "location": "Remote",
        "employment_type": "Full-time",
        "min_experience_years": 3.0,
        "required_skills": ["Python", "FastAPI", "PostgreSQL"],
        "preferred_skills": ["Docker", "Redis"],
        "status": "active"
    }
    res = client.post(
        "/api/jobs",
        json=job_payload,
        headers={"Authorization": f"Bearer {recruiter_token}"}
    )
    assert res.status_code == 201
    data = res.json()
    assert data["success"] is True
    assert data["data"]["title"] == "Senior Backend Python Developer"
    assert len(data["data"]["skills"]) == 5

def test_candidate_cannot_post_job(client, candidate_token):
    job_payload = {
        "title": "Unauthorized Job",
        "company": "Fake Inc.",
        "description": "Short description.",
        "required_skills": ["Python"]
    }
    res = client.post(
        "/api/jobs",
        json=job_payload,
        headers={"Authorization": f"Bearer {candidate_token}"}
    )
    assert res.status_code == 403

def test_search_jobs_publicly(client, recruiter_token):
    # Post a job first
    client.post(
        "/api/jobs",
        json={
            "title": "Machine Learning Specialist",
            "company": "AI Labs",
            "description": "Developing ML algorithms with Scikit-Learn.",
            "location": "Remote",
            "required_skills": ["Python", "Machine Learning"]
        },
        headers={"Authorization": f"Bearer {recruiter_token}"}
    )

    res = client.get("/api/jobs?search=Machine")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["data"]["total"] >= 1
    assert "Machine Learning" in data["data"]["items"][0]["title"]
