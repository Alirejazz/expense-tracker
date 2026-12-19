from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from app.routers import transactions
from app.database import engine, Base
from app import models


Base.metadata.create_all(bind=engine)

app = FastAPI(title="Expense Tracker API")

# Connect Static Files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Connect Transaction Router
app.include_router(transactions.router)


@app.get("/")
def home():
    return FileResponse("static/index.html")