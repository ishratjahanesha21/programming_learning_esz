from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import engine, Base, SessionLocal
from .seed import seed_demo_data
from .routes import auth, courses, lessons, profile, compiler

# Create all tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Esz Backend API",
    description="FastAPI backend for the Esz programming education platform",
    version="0.1.0",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(lessons.router)
app.include_router(profile.router)
app.include_router(compiler.router)


@app.on_event("startup")
def on_startup():
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "Esz API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
