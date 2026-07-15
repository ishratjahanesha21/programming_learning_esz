import os
import secrets
from urllib.parse import urlencode
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
import httpx
from sqlalchemy.orm import Session
from database import get_db
from models import User
from auth import create_access_token

router = APIRouter(prefix="/api/auth", tags=["oauth"])

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")

# ── Google OAuth ──
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:8000/api/auth/google/callback")

# ── GitHub OAuth ──
GITHUB_CLIENT_ID = os.getenv("GITHUB_CLIENT_ID", "")
GITHUB_CLIENT_SECRET = os.getenv("GITHUB_CLIENT_SECRET", "")
GITHUB_REDIRECT_URI = os.getenv("GITHUB_REDIRECT_URI", "http://localhost:8000/api/auth/github/callback")


def get_or_create_oauth_user(
    db: Session,
    provider: str,
    provider_user_id: str,
    email: str,
    name: str,
    image: str | None = None,
) -> User:
    """Find existing user by oauth_provider+oauth_id or email, or create new."""
    # Check by OAuth provider ID first
    user = (
        db.query(User)
        .filter(User.oauth_provider == provider, User.oauth_id == provider_user_id)
        .first()
    )
    if user:
        # Update image if changed
        if image and user.image != image:
            user.image = image
            db.commit()
        return user

    # Check by email (link existing account)
    user = db.query(User).filter(User.email == email).first()
    if user:
        user.oauth_provider = provider
        user.oauth_id = provider_user_id
        if image:
            user.image = image
        db.commit()
        return user

    # Create new user
    user = User(
        name=name,
        email=email,
        password_hash=None,
        image=image,
        oauth_provider=provider,
        oauth_id=provider_user_id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


# ══════════════════════════════════════════════════════════
#  Google
# ══════════════════════════════════════════════════════════

@router.get("/google")
def google_login(state: str = ""):
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=500, detail="Google OAuth not configured. Set GOOGLE_CLIENT_ID env var.")

    if not state:
        state = secrets.token_urlsafe(32)

    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": GOOGLE_REDIRECT_URI,
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "access_type": "offline",
        "prompt": "consent",
    }
    return RedirectResponse(f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}")


@router.get("/google/callback")
async def google_callback(code: str = "", state: str = "", db: Session = Depends(get_db)):
    if not code:
        raise HTTPException(status_code=400, detail="Missing authorization code")

    # Exchange code for tokens
    async with httpx.AsyncClient() as client:
        token_resp = await client.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "redirect_uri": GOOGLE_REDIRECT_URI,
                "grant_type": "authorization_code",
            },
        )
        if token_resp.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}/login?error=google_token_failed")
        token_data = token_resp.json()

        # Fetch user info
        user_resp = await client.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {token_data['access_token']}"},
        )
        if user_resp.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}/login?error=google_user_failed")
        profile = user_resp.json()

    user = get_or_create_oauth_user(
        db,
        provider="google",
        provider_user_id=profile["id"],
        email=profile["email"],
        name=profile.get("name", profile["email"].split("@")[0]),
        image=profile.get("picture"),
    )

    jwt_token = create_access_token(user.id)
    return RedirectResponse(f"{FRONTEND_URL}/login?token={jwt_token}")


# ══════════════════════════════════════════════════════════
#  GitHub
# ══════════════════════════════════════════════════════════

@router.get("/github")
def github_login(state: str = ""):
    if not GITHUB_CLIENT_ID:
        raise HTTPException(status_code=500, detail="GitHub OAuth not configured. Set GITHUB_CLIENT_ID env var.")

    if not state:
        state = secrets.token_urlsafe(32)

    params = {
        "client_id": GITHUB_CLIENT_ID,
        "redirect_uri": GITHUB_REDIRECT_URI,
        "scope": "read:user user:email",
        "state": state,
    }
    return RedirectResponse(f"https://github.com/login/oauth/authorize?{urlencode(params)}")


@router.get("/github/callback")
async def github_callback(code: str = "", state: str = "", db: Session = Depends(get_db)):
    if not code:
        raise HTTPException(status_code=400, detail="Missing authorization code")

    # Exchange code for access token
    async with httpx.AsyncClient() as client:
        token_resp = await client.post(
            "https://github.com/login/oauth/access_token",
            json={
                "client_id": GITHUB_CLIENT_ID,
                "client_secret": GITHUB_CLIENT_SECRET,
                "code": code,
                "redirect_uri": GITHUB_REDIRECT_URI,
            },
            headers={"Accept": "application/json"},
        )
        if token_resp.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}/login?error=github_token_failed")
        token_data = token_resp.json()
        access_token = token_data.get("access_token")
        if not access_token:
            return RedirectResponse(f"{FRONTEND_URL}/login?error=github_token_failed")

        # Fetch user info
        user_resp = await client.get(
            "https://api.github.com/user",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/json",
            },
        )
        if user_resp.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}/login?error=github_user_failed")
        profile = user_resp.json()

        # Fetch primary email
        email_resp = await client.get(
            "https://api.github.com/user/emails",
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/json",
            },
        )
        emails = email_resp.json() if email_resp.status_code == 200 else []
        primary_email = next(
            (e["email"] for e in emails if e.get("primary")), 
            profile.get("email") or f"{profile['login']}@github.local"
        )

    user = get_or_create_oauth_user(
        db,
        provider="github",
        provider_user_id=str(profile["id"]),
        email=primary_email,
        name=profile.get("name") or profile["login"],
        image=profile.get("avatar_url"),
    )

    jwt_token = create_access_token(user.id)
    return RedirectResponse(f"{FRONTEND_URL}/login?token={jwt_token}")
