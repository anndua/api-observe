# API Observe

A backend-focused API observability platform built with **FastAPI, PostgreSQL, Redis, React, and Docker**.

API Observe allows developers to create projects, generate API keys, ingest request events, and monitor metrics such as latency, status codes, error rates, and endpoint usage through a dashboard.

---

## Features

* User authentication
* Project creation and management
* API key generation
* Secure API key hashing
* Request ingestion endpoint
* Request latency tracking
* Success and error rate monitoring
* Status code analytics
* HTTP method analytics
* Top endpoint statistics
* Recent request logs
* Redis-based rate limiting
* Dockerized development environment

---

## Tech Stack

### Backend

* FastAPI
* SQLAlchemy
* Alembic
* PostgreSQL
* Redis
* Pydantic

### Frontend

* React
* TypeScript
* Axios

### DevOps

* Docker
* Docker Compose

---

## Architecture

Client Applications send request events using an API key.

```
Client App
     ↓
API Observe Ingest Endpoint
     ↓
FastAPI Backend
     ↓
PostgreSQL + Redis
     ↓
Dashboard Analytics
```

---

## Dashboard Metrics

API Observe tracks:

* Average latency
* Success rate
* Error rate
* Status code distribution
* Request methods
* Most used endpoints
* Recent requests

---

## Security

* API keys are hashed before storage.
* Authentication uses JWT.
* Rate limiting is implemented using Redis.
* API keys are sent through custom headers.

---

## Local Setup

### Clone repository

```bash
git clone https://github.com/anndua/api-observe.git
cd api-observe
```

### Create environment file

```env
DATABASE_URL=...
REDIS_URL=...
SECRET_KEY=...
```

### Start services

```bash
docker compose up --build
```

Backend:

```
http://localhost:8000
```

Frontend:

```
http://localhost:5173
```

---

## Future Improvements

* Time-series charts
* WebSocket live updates
* Grafana integration
* Email alerts
* Request tracing
* Deployment to cloud infrastructure

---

## Screenshots

Add screenshots here:

* Login Page
* Create Project Page
* API Key Generation
* Dashboard
* Packet Animation

---

## Why I Built This

I wanted to understand how API monitoring systems work internally and gain practical experience with:

* FastAPI
* Database design
* Redis caching and rate limiting
* Authentication and authorization
* Docker and containerized development
* Frontend-backend integration

---

## Author

**Ananthu A**

Computer Science and Business Systems Student

Model Engineering College
