import uuid

def get_file_type(mime_type: str):
    """Categorizes files for the StoreIt UI"""
    if not mime_type:
        return "other"
    mime_type = mime_type.lower()
    if "image" in mime_type: return "image"
    if "video" in mime_type: return "video"
    if "audio" in mime_type: return "audio"
    if "pdf" in mime_type or "msword" in mime_type or "text" in mime_type: return "document"
    return "other"

def generate_unique_name(filename: str):
    """Adds a unique ID to filename to prevent overwriting"""
    return f"{uuid.uuid4()}_{filename}"