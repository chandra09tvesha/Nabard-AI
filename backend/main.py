from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from dotenv import load_dotenv
import pandas as pd
import os

# ----------------------------------------
# Load Environment Variables
# ----------------------------------------
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise Exception("GEMINI_API_KEY not found in .env")

# ----------------------------------------
# Gemini Client
# ----------------------------------------
client = genai.Client(api_key=API_KEY)

# ----------------------------------------
# FastAPI App
# ----------------------------------------
app = FastAPI(title="FinPilot AI Backend")

# ----------------------------------------
# CORS
# ----------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------------------
# Request Model
# ----------------------------------------
class ChatRequest(BaseModel):
    message: str

# ----------------------------------------
# Home
# ----------------------------------------
@app.get("/")
def home():
    return {
        "status": "Backend Running ✅",
        "message": "Welcome to FinPilot AI Backend"
    }

# ----------------------------------------
# List Gemini Models
# ----------------------------------------
@app.get("/models")
def list_models():
    try:

        models = []

        for model in client.models.list():
            models.append(model.name)

        return {
            "models": models
        }

    except Exception as e:
        return {
            "error": str(e)
        }

# ----------------------------------------
# AI Chat
# ----------------------------------------
@app.post("/chat")
def chat(request: ChatRequest):

    try:

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=request.message
        )

        return {
            "response": response.text
        }

    except Exception as e:

        return {
            "error": str(e)
        }

# ----------------------------------------
# Upload CSV / Excel
# ----------------------------------------
@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):

    try:

        # Read CSV
        if file.filename.endswith(".csv"):
            df = pd.read_csv(file.file)

        # Read Excel
        elif file.filename.endswith(".xlsx"):
            df = pd.read_excel(file.file)

        else:
            return {
                "error": "Only CSV and XLSX files are supported."
            }

        return {

            "filename": file.filename,

            "rows": len(df),

            "columns": list(df.columns),

            "preview": df.head().to_dict(orient="records")

        }

    except Exception as e:

        return {
            "error": str(e)
        }