#  Autocorrect System with Levenshtein Distance

A real-time autocorrect web application that uses the **Levenshtein Distance algorithm** with **dynamic programming** to suggest corrections for misspelled words.

##  Features

- **Real-time autocorrect suggestions** as you type
- **Top K suggestions** with edit distance scores
- **Interactive matrix visualization** showing the dynamic programming computation
- **Customizable parameters** (max edit distance, number of suggestions)
- **Clean, responsive UI** built with vanilla HTML, CSS, and JavaScript
- **FastAPI backend** for efficient processing

##  Tech Stack

- **Backend:** FastAPI (Python)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Algorithm:** Levenshtein Distance with Dynamic Programming

##  Algorithm Explanation

**Levenshtein Distance** measures the minimum number of single-character edits (insertions, deletions, or substitutions) needed to transform one word into another.

**Example:**
- `cat` → `hat` = 1 edit (substitute 'c' with 'h')
- `hello` → `helo` = 1 edit (delete one 'l')
- `kitten` → `sitting` = 3 edits

**Dynamic Programming Approach:**
We build an (m+1) × (n+1) matrix where:
- `m` = length of first word
- `n` = length of second word
- Each cell `[i][j]` represents the minimum edits needed to transform the first `i` characters of word1 into the first `j` characters of word2

This avoids recalculating the same subproblems, achieving **O(m × n)** time complexity and **O(m × n)** space complexity.

##  Setup Instructions

### Prerequisites
- Python 3.8+
- pip

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd autocorrect-app
```

2. **Install Python dependencies**
```bash
cd backend
pip install -r requirements.txt
```

3. **Create a dictionary file** (optional)
Create `backend/dictionary.txt` with one word per line. If not provided, a default dictionary will be used.

Example `dictionary.txt`:
```
hello
world
python
programming
algorithm
computer
science
...
```

4. **Start the FastAPI backend**
```bash
cd backend
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

5. **Open the frontend**
Open `frontend/index.html` in your browser, or serve it with a simple HTTP server:

```bash
cd frontend
python -m http.server 3000
```

Then visit `http://localhost:3000`

## 📁 Project Structure

```
autocorrect-app/
├── backend/
│   ├── main.py              # FastAPI server with endpoints
│   ├── levenshtein.py       # Core algorithm implementation
│   ├── dictionary.txt       # Word dictionary (optional)
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── index.html          # Main HTML page
│   ├── style.css           # Styling
│   └── script.js           # Frontend logic
└── README.md               # This file
```

## 🎮 Usage

1. Type a word in the input field (e.g., "helo", "progrmming")
2. See real-time suggestions with edit distances
3. Click on any suggestion to view the Levenshtein distance matrix
4. Adjust max distance and top K parameters as needed

## 🔗 API Endpoints

### `POST /correct`
Get autocorrect suggestions for a word.

**Request:**
```json
{
  "word": "helo",
  "max_distance": 2,
  "top_k": 5
}
```

**Response:**
```json
{
  "input_word": "helo",
  "suggestions": [
    {"word": "hello", "distance": 1},
    {"word": "help", "distance": 2}
  ],
  "found": true
}
```

### `POST /matrix`
Get the Levenshtein distance matrix for visualization.

**Request:**
```json
{
  "word1": "cat",
  "word2": "hat"
}
```

**Response:**
```json
{
  "word1": "cat",
  "word2": "hat",
  "matrix": [[0,1,2,3], [1,1,2,3], [2,1,1,2], [3,2,2,1]]
}
```

### `GET /stats`
Get dictionary statistics.

##  Testing

Test the algorithm with these examples:
- `helo` → `hello` (distance: 1)
- `progrmming` → `programming` (distance: 1)
- `kitten` → `sitting` (distance: 3)
- `accomodate` → `accommodate` (distance: 1)

##  Key Optimizations

1. **Dynamic Programming:** Avoids recalculating subproblems
2. **Early Termination:** Stops checking words beyond max distance
3. **Efficient Dictionary Lookup:** Optimized for large-scale datasets
4. **Debounced API Calls:** Prevents excessive requests while typing

##  Interview Tips

When explaining this project:

1. **Start with the problem:** "Autocorrect needs to find the closest matching words efficiently"
2. **Explain Levenshtein Distance:** Use the simple cat→hat example
3. **Highlight DP approach:** "We use dynamic programming to avoid recalculating the same subproblems, making it efficient even for large dictionaries"
4. **Discuss optimizations:** Mention early termination, distance thresholds
5. **Show the demo:** Live demonstration is powerful!

##  Contributing

Feel free to fork this project and submit pull requests!

##  License

MIT License

---

**Built  using FastAPI and Vanilla JavaScript**