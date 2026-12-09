from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from app.database import test_connection
from app.database import create_account
from app.database import save_preference
from app.database import find_matches
from app.supabase_client import supabase
from app.supabase_client import authenticated_client
from app.services.matcher import Student, find_groups, group_to_response


app = FastAPI(title="Study Group Matcher API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500", "http://localhost:5500"],
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

def get_access_token(authorization: str | None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Missing authentication token"
        )

    return authorization.removeprefix("Bearer ").strip()

class SignupRequest(BaseModel):
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class ProfileRequest(BaseModel):
    name: str
    school: str
    major: str

class PreferenceRequest(BaseModel):
    class_name: str
    section: str | None = None
    study_type: str | None = None
    availability: str

@app.get("/")
def read_root():
    return {"message": "Study Group Matcher API is running"}


@app.get("/api/health/supabase")
def supabase_health_check():
    try:
        result = test_connection()

        return{
            "connected": True,
            "rows_found": len(result.data or [])
        }
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@app.post("/api/auth/signup")
def signup(request: SignupRequest):
    try:
        result = supabase.auth.sign_up(
            {
                "email": request.email,
                "password": request.password,
            }
        )
        return{
            "message": "Account created",
            "user_id": result.user.id if result.user else None,
            "session_created": result.session is not None,
        }
    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@app.post("/api/auth/login")
def login(request: LoginRequest):
    try:
        result = supabase.auth.sign_in_with_password({
            "email": request.email,
            "password": request.password,
        })

        return {
            "message": "Login successful",
            "access_token": result.session.access_token,
            "refresh_token": result.session.refresh_token,
            "user_id": result.user.id,
        }

    except Exception as error:
        raise HTTPException(
            status_code=401,
            detail=str(error)
        )


@app.get("/api/profile/me")
def get_my_profile(
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        result = (
            user_client
            .table("profiles")
            .select("*")
            .eq("id", user.user.id)
            .maybe_single()
            .execute()
        )

        if not result.data:
            raise HTTPException(status_code=404, detail="Profile not found")

        return result.data

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.get("/api/preferences/me")
def get_my_preferences(
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        result = (
            user_client
            .table("study_preferences")
            .select("*")
            .eq("user_id", user.user.id)
            .limit(1)
            .execute()
        )

        if not result.data:
            raise HTTPException(status_code=404, detail="Preferences not found")

        return result.data[0]

    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))

@app.post("/api/profile")
def create_profile(
    request: ProfileRequest,
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        result = create_account(
            name=request.name,
            school=request.school,
            email=user.user.email,
            major=request.major,
            user_id=user.user.id,
            client=user_client,
        )

        return {
            "message": "Profile created",
            "profile": result.data,
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )


@app.post("/api/preferences")
def create_preference(
    request: PreferenceRequest,
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        result = save_preference(
            class_name=request.class_name,
            section=request.section,
            study_type=request.study_type,
            availability=request.availability,
            user_id=user.user.id,
            client=user_client,
        )

        return {
            "message": "Study preference saved",
            "preference": result.data,
        }
    
    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
class GroupCreateRequest(BaseModel):
    name: str
    class_name: str
    section: str | None = None
    description: str | None = None
@app.get("/api/groups/recommended")
def get_recommended_groups(
    class_name: str = "CSE 310",
    section: str | None = None,
    authorization : str | None = Header(default=None),
):
    token = get_access_token(authorization)
    user_client = authenticated_client(token)

    try:
        query = (
            user_client
            .table("study_preferences")
            .select("*, profiles(name, school, major)")
            .eq("class_name", class_name)
        )

        if section:
            query = query.eq("section", section)

        result = query.execute()

        students = []

        for row in result.data or []:
            profile = row.get("profiles") or {}

            availability = frozenset(
                time.strip().casefold()
                for time in (row.get("availability") or "").split(",")
                if time.strip()
            )

            students.append(
                Student(
                    name=profile.get("name", "Unknown"),
                    major=profile.get("major", ""),
                    course=row["class_name"],
                    availability=availability,
                )
            )

        groups = find_groups(students)

        return [
            group_to_response(group, group_id)
            for group_id, group in enumerate(groups, start=1)
            if len(group) > 1
        ]

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )
@app.post("/api/groups")
def create_group(
    request: GroupCreateRequest,
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        group_result = (
            user_client
            .table("study_groups")
            .insert({
                "name": request.name,
                "class_name": request.class_name,
                "section": request.section or "",
                "created_by": user.user.id,
            })
            .select()
            .single()
            .execute()
        )

        group = group_result.data

        user_client.table("group_members").insert({
            "group_id": group["id"],
            "user_id": user.user.id,
        }).execute()

        return group

    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.get("/api/groups/my")
def get_my_groups(
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        memberships = (
            user_client
            .table("group_members")
            .select("group_id")
            .eq("user_id", user.user.id)
            .execute()
        )

        group_ids = [
            membership["group_id"]
            for membership in memberships.data or []
        ]

        if not group_ids:
            return []

        groups = (
            user_client
            .table("study_groups")
            .select("*")
            .in_("id", group_ids)
            .execute()
        )

        return groups.data or []

    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.get("/api/groups/available")
def get_available_groups(
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        memberships = (
            user_client
            .table("group_members")
            .select("group_id")
            .eq("user_id", user.user.id)
            .execute()
        )

        joined_ids = [row["group_id"] for row in memberships.data or []]

        groups = (
            user_client
            .table("study_groups")
            .select("*")
            .execute()
        )

        return [
            group for group in (groups.data or [])
            if group["id"] not in joined_ids
        ]

    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/api/groups/{group_id}/join")
def join_group(
    group_id: int,
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        result = (
            user_client
            .table("group_members")
            .insert({
                "group_id": group_id,
                "user_id": user.user.id,
            })
            .execute()
        )

        return {
            "message": "Joined group",
            "membership": result.data,
        }

    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.delete("/api/groups/{group_id}/leave")
def leave_group(
    group_id: int,
    authorization: str | None = Header(default=None),
):
    try:
        token = get_access_token(authorization)
        user_client = authenticated_client(token)
        user = user_client.auth.get_user(token)

        result = (
            user_client
            .table("group_members")
            .delete()
            .eq("group_id", group_id)
            .eq("user_id", user.user.id)
            .execute()
        )

        return {
            "message": "Left group",
            "membership": result.data,
        }

    except Exception as error:
        raise HTTPException(status_code=400, detail=str(error))
