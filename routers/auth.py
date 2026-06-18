from fastapi import APIRouter

router =APIRouter(
    prefix="/auth",
    tags=["Auth"]
)
from fastapi import Depends, HTTPException
from sqlmodel import Session, select
import jwt
from database import get_session
from models import User
from schemas import UserCreate,Userlogin
from fastapi.security import OAuth2PasswordRequestForm
from security import Hash_password,verify_password,create_access_token,get_current_user,create_refresh_token
from config import SECRET_KEY, ALGORITHM
@router.post("/register")
def register(user_data:UserCreate,session:Session=Depends(get_session)):
    existing_user=session.exec(select(User).where(User.email==user_data.email)).first()
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="email already exist"
        )
    user=User(
        email=user_data.email,
        hashed_password=Hash_password(user_data.password)
    )
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


@router.post("/login")
def login(form_data:OAuth2PasswordRequestForm=Depends(),session:Session=Depends(get_session)):
    user=session.exec(select(User).where(User.email==form_data.username)).first()
    if not user:
        raise HTTPException(
            status_code=401,
            detail="invalid credentials"

        )
    if not verify_password(form_data.password,user.hashed_password):
         raise HTTPException(
            status_code=401,
            detail="invalid credentials"

        )
    access_token =create_access_token({"sub":user.email})
    refresh_token =create_refresh_token({"sub":user.email})
    return{
        "access_token":access_token,
        "refresh_token":refresh_token,
        "token_type":"bearer"
    }
    


@router.get("/me")
def get_me(current_user:User=Depends(get_current_user)):


    return {"message":"hi"}
    



@router.post("/refresh")
def refresh_token(refresh_token:str):
    try:
        payload=jwt.decode(
            refresh_token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )
        if payload.get("type") !="refresh":
            raise HTTPException(
                status_code =401,
                detail="invalid token"
            )
        email=payload.get("sub")
        new_access_token=create_access_token({"sub":email})
        return{
            "äccess_token":new_access_token
        }
    except:
        raise HTTPException(
            status_code=401,
            detail="invalid refresh token"
        )
