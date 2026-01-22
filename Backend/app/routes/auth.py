from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

router = APIRouter()

# This is what the Frontend sends
class UserAuth(BaseModel):
    email: str
    password: str

# Simple placeholder for registration
@router.post("/register")
async def register(user: UserAuth):
    # Later, we will add code here to save to your database
    return {"message": "User created successfully", "email": user.email}

# Simple placeholder for login
@router.post("/login")
async def login(user: UserAuth):
    # For now, let's just accept any login that uses 'password123'
    if user.password == "password123":
        return {"access_token": "fake-key-123", "token_type": "bearer"}
    else:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )