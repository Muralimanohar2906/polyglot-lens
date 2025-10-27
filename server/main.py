# Polyglot Lens — Auto Page + Image Summarizer (Gemini 2.5 Flash)
# Handles full-page text + multiple images with fallback

import os, base64
from typing import Optional, List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai

# 1️⃣ Setup
load_dotenv()
API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "models/gemini-2.5-flash")
if not API_KEY:
    raise RuntimeError("Please set GEMINI_API_KEY in .env")

genai.configure(api_key=API_KEY)
model = genai.GenerativeModel(MODEL_NAME)

# 2️⃣ App
app = FastAPI(title="Polyglot Lens (Auto Mode)", version="3.1")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PagePayload(BaseModel):
    text: Optional[str] = ""
    images: Optional[List[str]] = []
    target_language: Optional[str] = "English"
    max_words: Optional[int] = 200


# 3️⃣ Core Gemini helper
def generate_response(prompt: str, images_b64: Optional[List[str]] = None) -> str:
    contents = [prompt]
    if images_b64:
        for img_b64 in images_b64[:5]:  # limit to 5 images
            try:
                decoded = base64.b64decode(img_b64)
                if len(decoded) < 5000:
                    continue  # skip tiny/blank
                contents.append({"mime_type": "image/png", "data": decoded})
            except Exception as e:
                print("⚠️ Skipping bad image:", e)

    try:
        response = model.generate_content(contents)
        if hasattr(response, "text") and response.text:
            return response.text.strip()
        return "(No response)"
    except Exception as e:
        # Retry text-only if image processing fails
        print("⚠️ Gemini image error, retrying text-only:", e)
        try:
            response = model.generate_content(prompt)
            return (
                response.text.strip() if hasattr(response, "text") else "(No response)"
            )
        except Exception as e2:
            return f"⚠️ Gemini Error (text-only failed): {e2}"


# 4️⃣ Routes
@app.get("/health")
def health():
    return {"status": "ok", "model": MODEL_NAME}


@app.post("/analyze_page")
def analyze_page(payload: PagePayload):
    prompt = f"""
You are Polyglot Lens — an AI that translates and summarizes webpages and related images.
1. Translate all text into {payload.target_language}.
2. Summarize in under {payload.max_words} words.
3. Include insights inferred from any provided images.
4. End with exactly three key points.

Format:
[Translation]
...
[Summary]
...
[Key Points]
- ...
- ...
- ...

Text:
{payload.text or "(no text)"}
"""
    return {"result": generate_response(prompt, payload.images)}
    