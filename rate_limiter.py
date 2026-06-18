from datetime import datetime
from fastapi import HTTPException

from redis_client import redis_client

MAX_REQUESTS_PER_MINUTE = 100

def check_rate_limit(project_id:int):
    current_minute = datetime.utcnow().strftime("%Y%m%d%H%M")
    key=f"rate_limit:{project_id}:{current_minute}"
    count= redis_client.incr(key)
    redis_client.expire(key, 60)
    if count>MAX_REQUESTS_PER_MINUTE:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded"
        )
    



