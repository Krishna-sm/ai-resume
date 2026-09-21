import io
from pypdf import PdfWriter

def test_resume_upload_and_delete(client, db_session, candidate_token):
    # Create valid minimal pdf with pypdf
    writer = PdfWriter()
    writer.add_blank_page(width=200, height=200)
    pdf_buffer = io.BytesIO()
    writer.write(pdf_buffer)
    pdf_buffer.seek(0)
    pdf_bytes = pdf_buffer.getvalue()

    fake_pdf = io.BytesIO(pdf_bytes)
    fake_pdf.name = "my_resume.pdf"

    response = client.post(
        "/api/resumes",
        headers={"Authorization": f"Bearer {candidate_token}"},
        files={"file": ("my_resume.pdf", fake_pdf, "application/pdf")}
    )

    assert response.status_code == 201
    data = response.json()
    assert data["success"] is True
    resume_id = data["data"]["id"]

    # Get my resumes
    res_list = client.get(
        "/api/resumes/me",
        headers={"Authorization": f"Bearer {candidate_token}"}
    )
    assert res_list.status_code == 200
    assert len(res_list.json()["data"]) >= 1

    # Download resume
    res_download = client.get(
        f"/api/resumes/{resume_id}/download",
        headers={"Authorization": f"Bearer {candidate_token}"}
    )
    assert res_download.status_code == 200

    # Delete resume
    res_delete = client.delete(
        f"/api/resumes/{resume_id}",
        headers={"Authorization": f"Bearer {candidate_token}"}
    )
    assert res_delete.status_code == 200
    assert res_delete.json()["success"] is True

    # Verify deleted
    res_get_again = client.get(
        f"/api/resumes/{resume_id}",
        headers={"Authorization": f"Bearer {candidate_token}"}
    )
    assert res_get_again.status_code == 404
