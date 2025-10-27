# 🌐 Polyglot Lens — Universal Translator & Summarizer (Gemini Edition)

A Chrome extension + Python FastAPI backend that translates and summarizes any text on the web using **Google Gemini AI**.

---

## ✨ Features
- 🖱️ Right-click selected text → **Translate**, **Summarize**, or **Translate + Summarize** instantly.  
- 💬 Popup UI to paste or type text manually.  
- ⚙️ Options page to configure backend URL and default target language.  
- 🧠 Backend powered by **Google Gemini (v0.85)** for natural, context-aware translations and concise summaries.  
- 🌍 Works offline for frontend (only backend needs internet).  

---

## 🧩 Architecture

---

## ⚙️ Setup Instructions

### 1️⃣ Backend (Python + Gemini)
```bash
cd server
python -m venv .venv && . .venv/Scripts/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Create your .env file (required)
echo GEMINI_API_KEY=your_google_api_key_here > .env
# Optional (default: gemini-1.5-flash)
echo GEMINI_MODEL=gemini-1.5-flash >> .env

# Run the FastAPI server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
