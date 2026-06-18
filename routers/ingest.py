from fastapi import APIRouter, Depends
from sqlmodel import Session,select
from fastapi import HTTPException
from models import RequestLog,Project
from database import get_session

from schemas import RequestLogCreate
from security import get_current_project

from rate_limiter import check_rate_limit


# Client App
#       ↓
# Observe Middleware
#       ↓
# POST /v1/ingest
#       ↓
# x-api-key
#       ↓
# find APIKey row
#       ↓
# verify hash
#       ↓
# get Project
#       ↓
# store RequestLog rows




router = APIRouter(
    prefix="/v1",
    tags=["Ingest"]
)
@router.post("/ingest")
def ingest(logs:list[RequestLogCreate],
           current_project:Project=Depends(get_current_project),
           session:Session=Depends(get_session)):
    
    request_logs=[]
    
    check_rate_limit(current_project.id)
    for log in logs:
          request_logs.append(RequestLog(
                endpoint=log.endpoint,
                method=log.method,
                status_code=log.status_code,
                latency_ms=log.latency_ms,
                project_id=current_project.id
          ))
          
    session.add_all(request_logs)
    session.commit()   
    return {
    "message": "Logs ingested successfully",
    "count": len(request_logs)}
   
          

       
        

