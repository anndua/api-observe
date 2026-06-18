from pydantic import BaseModel

class UserCreate(BaseModel):
    email:str
    password:str


class Userlogin(BaseModel):
    email:str
    password:str


class TokenResponse(BaseModel):
    access_token:str
    token_type:str



class ProjectCreate(BaseModel):
    name:str



class APIKeyCreate(BaseModel):
    name:str




class RequestLogCreate(BaseModel):
    endpoint: str
    method: str
    status_code: int
    latency_ms: int