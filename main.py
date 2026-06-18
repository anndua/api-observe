from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers.auth import router as auth_router
from routers.projects import router as project_router
from routers.api_keys import router as api_router
from routers.ingest import router as ingest_router
from routers.stats import router as stats_router


app = FastAPI()


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5176",
        "http://127.0.0.1:5176",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Root route
@app.get("/")
def root():
    return {"message": "API Observe"}


# Routers
app.include_router(auth_router)
app.include_router(project_router)
app.include_router(api_router)
app.include_router(ingest_router)
app.include_router(stats_router)


