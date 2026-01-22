from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client
import uuid
import re

app = FastAPI()

# --- CORS SETTINGS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- SUPABASE CONFIG ---
PROJECT_ID = "nfnbsveloqgpmegnryyw"
URL = f"https://{PROJECT_ID}.supabase.co"
KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5mbmJzdmVsb3FncG1lZ25yeXl3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5NDU4ODIsImV4cCI6MjA4MzUyMTg4Mn0.aqcCgztfR-g9yvBOlglczcMiqsU-m7_ukLo4tgWD8Y0"
supabase = create_client(URL, KEY)


class AuthRequest(BaseModel):
    email: str
    password: str


@app.get("/")
async def root():
    return {"status": "Security Active", "RLS": "Enabled"}


# --- AUTHENTICATION ---

@app.post("/auth/login")
async def login(user: AuthRequest):
    try:
        clean_email = user.email.strip().lower()
        res = supabase.table("users").select("*").eq("email", clean_email).execute()
        if not res.data:
            raise HTTPException(status_code=401, detail="No account found")
        db_user = res.data[0]
        if str(db_user["password"]) != user.password.strip():
            raise HTTPException(status_code=401, detail="Incorrect password")
        return {"success": True, "user": {"id": str(db_user["id"]), "email": db_user["email"]}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- FILE MANAGEMENT ---

@app.get("/files")
async def get_files(user_id: str = Query(...)):
    if user_id == "undefined" or not user_id:
        return []
    try:
        # Filter by owner (user_id) and ensure file isn't deleted
        res = supabase.table("files").select("*").eq("user_id", user_id).eq("is_deleted", False).execute()
        return res.data
    except Exception as e:
        return []


@app.post("/upload")
async def upload_file(user_id: str = Query(...), file: UploadFile = File(...)):
    try:
        file_content = await file.read()
        unique_name = f"{uuid.uuid4()}_{file.filename}"
        supabase.storage.from_("media-files").upload(path=unique_name, file=file_content)
        public_url = f"{URL}/storage/v1/object/public/media-files/{unique_name}"

        file_record = {
            "name": file.filename,
            "storage_path": public_url,
            "mime_type": file.content_type,
            "user_id": user_id,
            "is_deleted": False
        }
        supabase.table("files").insert(file_record).execute()
        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/files/{file_id}")
async def delete_file(file_id: str, user_id: str = Query(...)):
    try:
        # SECURITY: Only update 'is_deleted' if the user_id matches the owner
        res = supabase.table("files") \
            .update({"is_deleted": True}) \
            .eq("id", file_id) \
            .eq("user_id", user_id) \
            .execute()

        if not res.data:
            raise HTTPException(status_code=404, detail="File not found or unauthorized")

        return {"success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))