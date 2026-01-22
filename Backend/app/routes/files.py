from fastapi import APIRouter, UploadFile, File, HTTPException
# Change these to relative imports:
from ..core.config import supabase, BUCKET_NAME
from ..utils.file_helpers import get_file_type, generate_unique_name

router = APIRouter()


@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        file_content = await file.read()
        unique_name = generate_unique_name(file.filename)
        storage_path = f"uploads/{unique_name}"

        # 1. Upload to Storage
        supabase.storage.from_(BUCKET_NAME).upload(storage_path, file_content)

        # 2. Get Public URL
        public_url = supabase.storage.from_(BUCKET_NAME).get_public_url(storage_path)

        # 3. Save to Database
        file_data = {
            "name": file.filename,
            "storage_path": public_url,
            "mime_type": file.content_type,
            "size": file.size,
            "type": get_file_type(file.content_type),
            "is_deleted": False
        }

        db_res = supabase.table("files").insert(file_data).execute()
        return {"success": True, "file": db_res.data[0]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/")
async def list_files(file_type: str = None, search: str = None):
    query = supabase.table("files").select("*").eq("is_deleted", False)
    if file_type:
        query = query.eq("type", file_type)
    if search:
        query = query.ilike("name", f"%{search}%")

    res = query.order("created_at", desc=True).execute()
    return res.data


@router.delete("/{file_id}")
async def delete_file(file_id: str):
    res = supabase.table("files").update({"is_deleted": True}).eq("id", file_id).execute()
    return {"message": "Moved to trash", "data": res.data}