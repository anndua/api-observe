from pwdlib import PasswordHash
from fastapi.security import OAuth2PasswordBearer
from sqlmodel import Session,select
from fastapi import Depends,HTTPException,Header
from models import APIKey 



password_hash=PasswordHash.recommended()


def Hash_password(password:str):
    return password_hash.hash(password)


def verify_password(password:str,hashed_password:str):
    return password_hash.verify(password,hashed_password)




from datetime import datetime,timedelta,timezone

import jwt

from config import SECRET_KEY,ALGORITHM,ACCESS_TOKEN_EXPIRE_MINUTES,REFRESH_TOKEN_EXPIRE_DAYS
from database import get_session
from models import User


def create_access_token(data:dict):
    to_encode= data.copy()
    expire=datetime.now(timezone.utc)+timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp":expire})
    encoded_jwt=jwt.encode(to_encode,
                           SECRET_KEY,
                           algorithm=ALGORITHM)
    
    return encoded_jwt


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token:str=Depends(oauth2_scheme),
                     session:Session=Depends(get_session)):
        try:
    

            payload=jwt.decode(token,
                       SECRET_KEY,
                       algorithms=[ALGORITHM])
        
            email=payload.get("sub")
            user=session.exec(select(User).where(User.email==email)).first()
            return user
        except:

            raise HTTPException(
        status_code=401,
        detail="Invalid token"
    )
        

def get_current_project(
          x_api_key:str=Header(),
          session:Session=Depends(get_session)
):   
     prefix=x_api_key[:11]
     print("received:", x_api_key)
     api_key=session.exec(select(APIKey).where(APIKey.key_prefix==prefix)).first()
     print(api_key)
     if not api_key:
          
       raise HTTPException(status_code=401,
        detail="Invalid api")
     if not verify_password(x_api_key,api_key.hashed_key):
         raise HTTPException(
        status_code=401,
        detail="Invalid apikey"
    )
     return api_key.project



def create_refresh_token(data:dict):
    to_encode=data.copy()
    expire=(datetime.now(timezone.utc)+timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS))
    to_encode.update({
        "exp":expire,
        "type":"refresh"
    })
    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


      
    







     






    
    
    








 
  




