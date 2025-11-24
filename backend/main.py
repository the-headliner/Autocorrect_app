from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from levenshtein import get_suggestions, get_matrix_visualization
import os

app = FastAPI(title="Autocorrect API")

# CORS middleware for frontend-backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load dictionary
DICTIONARY = []
dictionary_path = "dictionary.txt"

if os.path.exists(dictionary_path):
    with open(dictionary_path, 'r') as f:
        DICTIONARY = [line.strip() for line in f if line.strip()]
else:
    # Default small dictionary if file doesn't exist
    DICTIONARY = [
        "hello", "world", "python", "programming", "algorithm",
        "computer", "science", "data", "structure", "function",
        "variable", "string", "integer", "boolean", "array",
        "dictionary", "list", "tuple", "class", "object",
        "method", "parameter", "return", "import", "module",
        "package", "library", "framework", "application", "system"
    ]

print(f"Loaded {len(DICTIONARY)} words into dictionary")


class CorrectionRequest(BaseModel):
    word: str
    max_distance: int = 2
    top_k: int = 5


class MatrixRequest(BaseModel):
    word1: str
    word2: str


@app.get("/")
async def root():
    return {
        "message": "Autocorrect API with Levenshtein Distance",
        "endpoints": {
            "/correct": "POST - Get word corrections",
            "/matrix": "POST - Get DP matrix visualization",
            "/stats": "GET - Dictionary statistics"
        }
    }


@app.post("/correct")
async def correct_word(request: CorrectionRequest):
    """
    Get autocorrect suggestions for a given word.
    """
    if not request.word:
        raise HTTPException(status_code=400, detail="Word cannot be empty")
    
    if len(request.word) > 50:
        raise HTTPException(status_code=400, detail="Word too long")
    
    suggestions = get_suggestions(
        request.word,
        DICTIONARY,
        max_distance=request.max_distance,
        top_k=request.top_k
    )
    
    return {
        "input_word": request.word,
        "suggestions": suggestions,
        "found": len(suggestions) > 0
    }


@app.post("/matrix")
async def get_matrix(request: MatrixRequest):
    """
    Get Levenshtein distance matrix for visualization.
    """
    if not request.word1 or not request.word2:
        raise HTTPException(status_code=400, detail="Both words required")
    
    if len(request.word1) > 20 or len(request.word2) > 20:
        raise HTTPException(status_code=400, detail="Words too long for visualization")
    
    matrix = get_matrix_visualization(request.word1, request.word2)
    
    return {
        "word1": request.word1,
        "word2": request.word2,
        "matrix": matrix
    }


@app.get("/stats")
async def get_stats():
    """
    Get dictionary statistics.
    """
    return {
        "total_words": len(DICTIONARY),
        "sample_words": DICTIONARY[:10]
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)