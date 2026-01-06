from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from backend.api import routes
from backend.database import engine, Base
import os

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Amazon FBA Profit Calculator API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes.router, prefix="/api")

# Serve frontend static files
# Only mount if the directory exists (it will in Docker)
if os.path.exists("static"):
    app.mount("/assets", StaticFiles(directory="static/assets"), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Exclude API routes from SPA fallback (return 404 via FastAPI default if not matched by router)
        if full_path.startswith("api"):
            raise HTTPException(status_code=404, detail="API endpoint not found")
        
        # Check if file exists in static root (like favicon.ico, images)
        static_file_path = os.path.join("static", full_path)
        if os.path.exists(static_file_path) and os.path.isfile(static_file_path):
             return FileResponse(static_file_path)

        # Otherwise serve index.html for SPA routing
        return FileResponse("static/index.html")

@app.get("/")
def read_root():
    # If static exists, serve index.html
    if os.path.exists("static/index.html"):
        return FileResponse("static/index.html")
    return {"message": "欢迎使用亚马逊 FBA 利润预估器 API (Frontend not built locally)"}
