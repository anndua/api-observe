import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from database import get_session
from models import Project, APIKey, User
from schemas import APIKeyCreate
from security import get_current_user, Hash_password
router = APIRouter(
    tags=["API keys"]
)
@router.post("/project/{project_id}/keys")
def create_api_keys(
    project_id:int,
    key_data:APIKeyCreate,
    current_user:User=Depends(get_current_user),
    session:Session=Depends(get_session)
):
    project=session.exec(select(Project).where(Project.id==project_id,
                                               Project.owner_id==current_user.id)).first()
    if not project or project.id==None:
        raise HTTPException(
            status_code=404,
            detail="project not found"
        )
    raw_key = "ak_live_"+secrets.token_urlsafe(32)
    key_pre=raw_key[:11]
    Hashed_key=Hash_password(raw_key)
    

    
    api_key=APIKey(
        name=key_data.name,
        key_prefix=key_pre,
        hashed_key=Hashed_key,
        project_id=project.id
        )
    session.add(api_key)
    session.commit()
    session.refresh(api_key)
    return {
        "api_key":raw_key
    } 
        




    


