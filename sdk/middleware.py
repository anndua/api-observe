import time
import httpx
from starlette.middleware.base import BaseHTTPMiddleware


class ObserveMiddleware(BaseHTTPMiddleware):

    def __init__(self, app, api_key: str):
        super().__init__(app)
        self.api_key = api_key

    async def dispatch(self, request, call_next):

        start_time = time.time()

        response = await call_next(request)

        latency_ms = int((time.time() - start_time) * 1000)

        endpoint = request.url.path
        method = request.method
        status_code = response.status_code

        payload = [
            {
                "endpoint": endpoint,
                "method": method,
                "status_code": status_code,
                "latency_ms": latency_ms
            }
        ]

        try:
            async with httpx.AsyncClient() as client:
                await client.post(
                    "http://localhost:8000/v1/ingest",
                    headers={
                        "x-api-key": self.api_key
                    },
                    json=payload
                )

        except Exception as e:
         print("INGEST ERROR:", e)

        return response