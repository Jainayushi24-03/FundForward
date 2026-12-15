from fastapi import FastAPI
from .api.router import router

app = FastAPI(title="FundForward")
app.include_router(router)
