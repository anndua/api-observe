from config import REDIS_URL





import  redis
assert REDIS_URL

redis_client = redis.Redis.from_url(REDIS_URL,
                                    decode_responses=True)