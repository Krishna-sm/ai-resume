from typing import List, Any, Dict
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import require_role
from app.models.user import User
from app.services.recommendation_service import recommendation_service
from app.schemas.common import StandardResponse

router = APIRouter(prefix="/recommendations", tags=["Job Recommendations"])

@router.get("/jobs", response_model=StandardResponse[List[Dict[str, Any]]])
def get_job_recommendations(
    limit: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("candidate"))
):
    recommendations = recommendation_service.get_recommendations_for_user(
        db,
        user_id=current_user.id,
        limit=limit
    )
    return StandardResponse(success=True, data=recommendations)
