from sqlmodel import create_engine, Session
from config import DATABASE_URL

if not DATABASE_URL:
    # Fail fast instead of creating an invalid engine (create_engine(""))
    raise RuntimeError("DATABASE_URL is not set. Please configure your .env with a valid database URL.")

engine = create_engine(DATABASE_URL)

def get_session():
    with Session(engine) as session:
        yield session


        
