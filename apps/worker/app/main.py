from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field
import os

app = FastAPI(title="GOD-T English Worker", version="1.0.0")


class CropJobRequest(BaseModel):
    test_id: str = Field(min_length=1)
    paper_path: str = Field(min_length=1)
    question_count: int = Field(gt=0, le=100)


class ShadowingRequest(BaseModel):
    script: str = Field(min_length=3)
    recognized_text: str = Field(min_length=1)


def require_worker_secret(x_worker_secret: str | None) -> None:
    expected = os.getenv("WORKER_SECRET")
    if expected and x_worker_secret != expected:
        raise HTTPException(status_code=401, detail="invalid worker secret")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/jobs/crop")
def create_crop_job(payload: CropJobRequest, x_worker_secret: str | None = Header(default=None)) -> dict[str, object]:
    require_worker_secret(x_worker_secret)
    return {
        "status": "queued",
        "test_id": payload.test_id,
        "steps": ["render_pdf", "detect_question_numbers", "crop_question_images", "await_admin_review"],
    }


@app.post("/shadowing/score")
def score_shadowing(payload: ShadowingRequest, x_worker_secret: str | None = Header(default=None)) -> dict[str, object]:
    require_worker_secret(x_worker_secret)
    target = normalize(payload.script).split()
    recognized = set(normalize(payload.recognized_text).split())
    important = [word for word in target if word not in {"a", "an", "the", "to", "of", "is", "am", "are"}]
    matches = [word for word in important if word in recognized]
    score = round((len(matches) / len(important)) * 100) if important else 0
    return {"score": score, "passed": score >= 72, "missing_words": [word for word in important if word not in recognized][:4]}


def normalize(value: str) -> str:
    return "".join(char.lower() if char.isalnum() or char.isspace() else " " for char in value).strip()
