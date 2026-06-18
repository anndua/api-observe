from sqlmodel import SQLModel, Field, Relationship
from datetime import datetime


class User(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    email: str
    hashed_password: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    projects: list["Project"] = Relationship(
        back_populates="owner"
    )

# user -> projects : 1 to N


class Project(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    name: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    owner_id: int = Field(foreign_key="user.id")

    owner: User = Relationship(
        back_populates="projects"
    )

    api_keys: list["APIKey"] = Relationship(
        back_populates="project"
    )

    request_logs: list["RequestLog"] = Relationship(
        back_populates="project"
    )

# project -> user : N to 1
# project -> api_keys : 1 to N
# project -> request_logs : 1 to N


class RequestLog(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)

    endpoint: str
    method: str
    status_code: int
    latency_ms: int

    timestamp: datetime = Field(
        default_factory=datetime.utcnow
    )

    project_id: int = Field(
        foreign_key="project.id"
    )

    project: Project = Relationship(
        back_populates="request_logs"
    )

# request_logs -> project : N to 1


class APIKey(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)

    name: str
    key_prefix: str
    hashed_key: str

    created_at: datetime = Field(
        default_factory=datetime.utcnow
    )

    project_id: int = Field(
        foreign_key="project.id"
    )

    project: Project = Relationship(
        back_populates="api_keys"
    )

# api_keys -> project : N to 1