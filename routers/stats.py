from fastapi import APIRouter, Depends
from sqlmodel import Session, select
from sqlalchemy import func

from database import get_session
from security import get_current_project
from models import Project, RequestLog


router = APIRouter(
    prefix="/v1/stats",
    tags=["Stats"]
)


@router.get("/total-requests")
def total_requests(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    total = session.exec(
        select(func.count(RequestLog.id))
        .where(RequestLog.project_id == current_project.id)
    ).one()

    return {
        "total_requests": total
    }


@router.get("/avg-latency")
def average_latency(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    avg_latency = session.exec(
        select(func.avg(RequestLog.latency_ms))
        .where(RequestLog.project_id == current_project.id)
    ).one()

    return {
        "avg_latency_ms": avg_latency
    }


@router.get("/status-codes")
def status_code_distribution(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    results = session.exec(
        select(
            RequestLog.status_code,
            func.count()
        )
        .where(RequestLog.project_id == current_project.id)
        .group_by(RequestLog.status_code)
    ).all()

    return {
        str(status_code): count
        for status_code, count in results
    }


from sqlalchemy import desc


@router.get("/top-endpoints")
def top_endpoints(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    results = session.exec(
        select(
            RequestLog.endpoint,
            func.count().label("count")
        )
        .where(RequestLog.project_id == current_project.id)
        .group_by(RequestLog.endpoint)
        .order_by(desc("count"))
    ).all()

    return [
        {
            "endpoint": endpoint,
            "count": count
        }
        for endpoint, count in results
    ]


@router.get("/recent-requests")
def recent_requests(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    logs = session.exec(
        select(RequestLog)
        .where(RequestLog.project_id == current_project.id)
        .order_by(RequestLog.timestamp.desc())
        .limit(20)
    ).all()

    return logs

from sqlalchemy import func
@router.get("/error-rate")
def error_rate(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    total = session.exec(
        select(func.count(RequestLog.id))
        .where(RequestLog.project_id == current_project.id)
    ).one()

    errors = session.exec(
        select(func.count(RequestLog.id))
        .where(
            RequestLog.project_id == current_project.id,
            RequestLog.status_code >= 400
        )
    ).one()

    rate = 0 if total == 0 else round((errors / total) * 100, 2)

    return {
        "error_rate_percent": rate
    }
@router.get("/success-rate")
def success_rate(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    total = session.exec(
        select(func.count(RequestLog.id))
        .where(RequestLog.project_id == current_project.id)
    ).one()

    success = session.exec(
        select(func.count(RequestLog.id))
        .where(
            RequestLog.project_id == current_project.id,
            RequestLog.status_code < 400
        )
    ).one()

    rate = 0 if total == 0 else round((success / total) * 100, 2)

    return {
        "success_rate_percent": rate
    }


@router.get("/slowest-endpoints")
def slowest_endpoints(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    results = session.exec(
        select(
            RequestLog.endpoint,
            func.avg(RequestLog.latency_ms).label("avg_latency")
        )
        .where(RequestLog.project_id == current_project.id)
        .group_by(RequestLog.endpoint)
        .order_by(func.avg(RequestLog.latency_ms).desc())
    ).all()

    return [
        {
            "endpoint": endpoint,
            "avg_latency_ms": round(avg_latency, 2)
        }
        for endpoint, avg_latency in results
    ]

@router.get("/methods")
def request_methods(
    current_project: Project = Depends(get_current_project),
    session: Session = Depends(get_session)
):

    results = session.exec(
        select(
            RequestLog.method,
            func.count()
        )
        .where(RequestLog.project_id == current_project.id)
        .group_by(RequestLog.method)
    ).all()

    return {
        method: count
        for method, count in results
    }

