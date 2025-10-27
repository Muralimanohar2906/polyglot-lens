"""
check_gemini_models.py
----------------------
Run this script to list all Gemini models your API key can access
and confirm which ones support `generateContent()`.
"""

import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load API key from .env
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("❌ GEMINI_API_KEY not found. Please add it to your .env file.")

# Configure Gemini
genai.configure(api_key=API_KEY)

print("\n🔍 Checking available Gemini models...\n")

# List all models and filter by generateContent support
try:
    models = genai.list_models()
    found = False
    for m in models:
        if "generateContent" in getattr(m, "supported_generation_methods", []):
            print(f"✅ {m.name}")
            found = True
    if not found:
        print("⚠️ No models found that support generateContent().")
    else:
        print("\n✅ Done checking models.")
except Exception as e:
    print(f"❌ Error fetching models: {e}") 
