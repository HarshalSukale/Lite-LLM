from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.api.auth import get_current_user
from app.models.user import User
from app.models.analytics import TokenUsageLog
from app.schemas.analytics import AnalyticsDashboardResponse, UsageSummaryItem, TokenUsageLogResponse

router = APIRouter()

@router.get("/dashboard", response_model=AnalyticsDashboardResponse)
def get_dashboard_analytics(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Computes global token usage, cost summaries, and average response times."""
    
    # Query total metrics for this user
    metrics = db.query(
        func.sum(TokenUsageLog.cost).label("total_cost"),
        func.count(TokenUsageLog.id).label("total_requests"),
        func.sum(TokenUsageLog.total_tokens).label("total_tokens"),
        func.avg(TokenUsageLog.latency).label("avg_latency")
    ).filter(TokenUsageLog.user_id == current_user.id).first()

    total_cost = float(metrics.total_cost or 0.0)
    total_requests = int(metrics.total_requests or 0)
    total_tokens = int(metrics.total_tokens or 0)
    average_latency = float(metrics.avg_latency or 0.0)

    # Provider breakdown
    provider_metrics = db.query(
        TokenUsageLog.provider,
        TokenUsageLog.model,
        func.count(TokenUsageLog.id).label("total_requests"),
        func.sum(TokenUsageLog.prompt_tokens).label("total_prompt_tokens"),
        func.sum(TokenUsageLog.completion_tokens).label("total_completion_tokens"),
        func.sum(TokenUsageLog.total_tokens).label("total_tokens"),
        func.sum(TokenUsageLog.cost).label("total_cost"),
        func.avg(TokenUsageLog.latency).label("avg_latency")
    ).filter(TokenUsageLog.user_id == current_user.id).group_by(
        TokenUsageLog.provider, TokenUsageLog.model
    ).all()

    by_provider = []
    for item in provider_metrics:
        by_provider.append(
            UsageSummaryItem(
                provider=item.provider,
                model=item.model,
                total_requests=item.total_requests or 0,
                total_prompt_tokens=item.total_prompt_tokens or 0,
                total_completion_tokens=item.total_completion_tokens or 0,
                total_tokens=item.total_tokens or 0,
                total_cost=float(item.total_cost or 0.0),
                avg_latency=float(item.avg_latency or 0.0)
            )
        )

    # Fetch last 20 logs
    recent_db_logs = db.query(TokenUsageLog).filter(
        TokenUsageLog.user_id == current_user.id
    ).order_by(TokenUsageLog.created_at.desc()).limit(20).all()

    recent_logs = [TokenUsageLogResponse.model_validate(log) for log in recent_db_logs]

    return AnalyticsDashboardResponse(
        total_cost=total_cost,
        total_requests=total_requests,
        total_tokens=total_tokens,
        average_latency=average_latency,
        by_provider=by_provider,
        recent_logs=recent_logs
    )
