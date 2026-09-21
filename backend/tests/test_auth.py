def test_register_candidate(client):
    res = client.post("/api/auth/register", json={
        "email": "new_user@careermatch.ai",
        "password": "Password123!",
        "full_name": "New User",
        "role": "candidate"
    })
    assert res.status_code == 201
    data = res.json()
    assert data["success"] is True
    assert "access_token" in data["data"]
    assert data["data"]["user"]["email"] == "new_user@careermatch.ai"

def test_register_duplicate_email_fails(client):
    client.post("/api/auth/register", json={
        "email": "duplicate@careermatch.ai",
        "password": "Password123!",
        "full_name": "Duplicate User",
        "role": "candidate"
    })
    res = client.post("/api/auth/register", json={
        "email": "duplicate@careermatch.ai",
        "password": "Password123!",
        "full_name": "Duplicate User",
        "role": "candidate"
    })
    assert res.status_code == 400

def test_login_success(client):
    client.post("/api/auth/register", json={
        "email": "login_test@careermatch.ai",
        "password": "Password123!",
        "full_name": "Login Test",
        "role": "candidate"
    })
    res = client.post("/api/auth/login", json={
        "email": "login_test@careermatch.ai",
        "password": "Password123!"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "access_token" in data["data"]

def test_login_wrong_password_fails(client):
    client.post("/api/auth/register", json={
        "email": "wrong_pwd@careermatch.ai",
        "password": "Password123!",
        "full_name": "Wrong Pwd",
        "role": "candidate"
    })
    res = client.post("/api/auth/login", json={
        "email": "wrong_pwd@careermatch.ai",
        "password": "WrongPassword!"
    })
    assert res.status_code == 401

def test_get_current_user_profile(client, candidate_token):
    res = client.get("/api/users/me", headers={"Authorization": f"Bearer {candidate_token}"})
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["data"]["email"] == "test_candidate@careermatch.ai"
