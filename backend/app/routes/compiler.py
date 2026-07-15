import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/compile", tags=["compiler"])

PISTON_URL = "https://emkc.org/api/v2/piston/execute"

LANG_MAP = {
    "python":     {"language": "python",     "version": "3.10.0"},
    "javascript": {"language": "javascript", "version": "18.15.0"},
    "java":       {"language": "java",       "version": "15.0.2"},
    "c":          {"language": "c",          "version": "10.2.0"},
    "cpp":        {"language": "c++",        "version": "10.2.0"},
}


class CompileRequest(BaseModel):
    language: str
    code: str
    stdin: str = ""


class CompileResponse(BaseModel):
    stdout: str
    stderr: str
    exit_code: int


@router.post("/", response_model=CompileResponse)
async def compile_code(body: CompileRequest):
    lang = body.language.lower()
    lang_config = LANG_MAP.get(lang)
    if not lang_config:
        raise HTTPException(status_code=400, detail=f'Language "{body.language}" is not supported')

    file_names = {
        "python": "main.py", "javascript": "main.js",
        "java": "Main.java", "c": "main.c", "cpp": "main.cpp",
    }

    payload = {
        "language": lang_config["language"],
        "version": lang_config["version"],
        "files": [{"name": file_names.get(lang, "main.txt"), "content": body.code}],
        "stdin": body.stdin,
        "args": [],
        "compile_timeout": 10000,
        "run_timeout": 10000,
    }

    async with httpx.AsyncClient(timeout=20.0) as client:
        try:
            response = await client.post(PISTON_URL, json=payload)
        except httpx.TimeoutException:
            raise HTTPException(status_code=408, detail="Execution timed out (20s limit)")

    if response.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Piston API error: {response.text}")

    data = response.json()
    run = data.get("run", {})

    return CompileResponse(
        stdout=run.get("stdout", ""),
        stderr=run.get("stderr", ""),
        exit_code=run.get("code", 0),
    )
