from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from database import get_session
from security import get_current_user
from models import User, Project
from schemas import ProjectCreate

router = APIRouter(
    prefix="/projects",
    tags=["projects"]
)


@router.post("/")
def create_projects(
    project_data: ProjectCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    existing_project = session.exec(
        select(Project).where(
            Project.name == project_data.name,
            Project.owner_id == current_user.id
        )
    ).first()

    if existing_project:
        raise HTTPException(
            status_code=400,
            detail="Project already exists"
        )

    project = Project(
        name=project_data.name,
        owner_id=current_user.id
    )

    session.add(project)
    session.commit()
    session.refresh(project)

    return project


@router.get("/")
def get_my_projects(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    projects = session.exec(
        select(Project).where(
            Project.owner_id == current_user.id
        )
    ).all()

    return projects


@router.delete("/project/{project_id}")
def delete_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    project = session.exec(
        select(Project).where(
            Project.id == project_id,
            Project.owner_id == current_user.id,
        )
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Import models locally to avoid circular imports
    from models import APIKey, RequestLog

    # Delete API keys + request logs for this project only
    keys = session.exec(select(APIKey).where(APIKey.project_id == int(project_id))).all()
    for k in keys:
        session.delete(k)

    logs = session.exec(select(RequestLog).where(RequestLog.project_id == int(project_id))).all()
    for l in logs:
        session.delete(l)

    session.delete(project)
    session.commit()

    return {"message": "Project deleted"}
