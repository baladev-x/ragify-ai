
import re
from uuid import uuid4

from fastapi import APIRouter, HTTPException, status, Depends
from pymongo.errors import DuplicateKeyError, PyMongoError

from app.database.mongodb import db

from app.models.user import (
    UserRegister,
    UserLogin,
    UserResponse,
    TokenResponse
)

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)

from app.core.dependencies import get_current_user


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

users_collection = db["users"]


# CREATE / VERIFY UNIQUE INDEXES
def ensure_user_indexes():
    try:
        users_collection.create_index(
            [("email", 1)],
            unique=True
        )

        users_collection.create_index(
            [("username", 1)],
            unique=True
        )

        print("User indexes verified successfully.")

    except PyMongoError as error:
        print("MongoDB index creation failed:", error)

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is currently unavailable"
        )


# REGISTER
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(user: UserRegister):

    ensure_user_indexes()

    email = str(user.email).lower().strip()
    username = user.username.strip()

    if not username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username cannot be empty"
        )

    try:
        existing_user = users_collection.find_one({
            "$or": [
                {"email": email},
                {"username": username}
            ]
        })

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email or username already registered"
            )

        user_id = str(uuid4())

        user_data = {
            "_id": user_id,
            "username": username,
            "email": email,
            "hashed_password": hash_password(user.password)
        }

        users_collection.insert_one(user_data)

        return UserResponse(
            id=user_id,
            username=username,
            email=email
        )

    except HTTPException:
        raise

    except DuplicateKeyError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email or username already registered"
        )

    except PyMongoError as error:
        print("User registration database error:", error)

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is currently unavailable"
        )


# LOGIN
@router.post(
    "/login",
    response_model=TokenResponse
)
def login_user(user: UserLogin):

    email = str(user.email).lower().strip()

    try:
        existing_user = users_collection.find_one({
            "email": email
        })

        if not existing_user:
            existing_user = users_collection.find_one({
                "email": {
                    "$regex": f"^{re.escape(email)}$",
                    "$options": "i"
                }
            })

        if not existing_user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )

        # Support both old and new MongoDB field names
        stored_hash = (
            existing_user.get("hashed_password")
            or existing_user.get("password_hash")
        )

        if not stored_hash:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )

        if not verify_password(user.password, stored_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )

        access_token = create_access_token(
            user_id=existing_user["_id"]
        )

        return TokenResponse(
            access_token=access_token,
            token_type="bearer"
        )

    except HTTPException:
        raise

    except PyMongoError as error:
        print("Login database error:", error)

        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is currently unavailable"
        )


# CURRENT AUTHENTICATED USER
@router.get(
    "/me",
    response_model=UserResponse
)
def get_me(
    current_user: dict = Depends(get_current_user)
):

    return UserResponse(
        id=current_user["_id"],
        username=current_user["username"],
        email=current_user["email"]
    )
