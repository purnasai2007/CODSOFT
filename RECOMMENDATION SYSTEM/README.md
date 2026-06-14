# 🎬 Movie Recommendation System

A full-stack web application that provides personalized movie recommendations using three different machine learning filtering strategies. The system features a fast, modern **FastAPI** backend and a responsive **React** frontend.

---

## 🧠 Recommendation Engine Strategies

The backend implements three distinct algorithms in [recommender.py](file:///C:/Users/Purna/OneDrive/Desktop/PROJECTS1/RECOMMENDATION%20SYSTEM/backend/recommender.py):

1. **Content-Based Filtering:**
   - Combines movie titles and genres to build custom feature vectors.
   - Computes features using a Term Frequency-Inverse Document Frequency (`TfidfVectorizer`) matrix.
   - Finds similar movies based on a **Cosine Similarity** score.
2. **Collaborative Filtering:**
   - Learns user preferences based on past ratings.
   - Pivots user ratings into a user-item matrix.
   - Performs matrix factorization using **Truncated Singular Value Decomposition (SVD)** to predict missing ratings and recommend movies the user hasn't rated yet.
3. **Hybrid Recommendation System:**
   - Computes a weighted average of the normalized content-based and collaborative filtering scores.
   - Mitigates the "cold-start" problem by leveraging metadata matching when user rating history is sparse.

---

## 🛠️ Tech Stack

### Backend
- **Python 3.10+**
- **FastAPI:** High-performance, async-ready web framework.
- **Uvicorn:** ASGI web server.
- **Pandas & NumPy:** Data manipulation and analysis.
- **Scikit-Learn:** TF-IDF calculation and Cosine Similarity computations.
- **SciPy:** Sparse matrix representation and SVD computation.

### Frontend
- **React 19:** Functional UI library.
- **Vite:** Next-generation frontend tooling and fast dev server.
- **Axios:** Promise-based HTTP client for API communication.
- **React Router DOM v7:** Client-side routing.

---

## 📂 Project Structure

```text
RECOMMENDATION SYSTEM/
├── backend/
│   ├── data/
│   │   ├── movies.csv        # Movie database metadata
│   │   └── ratings.csv       # User ratings dataset
│   ├── data_loader.py        # Helper to load/preprocess CSV files
│   ├── recommender.py        # ML filtering models (Content, Collaborative, Hybrid)
│   ├── main.py               # FastAPI application routing and bootstrap
│   └── requirements.txt      # Python package dependencies
├── frontend/
│   ├── src/                  # React source components and views
│   ├── index.html            # Vite template entrypoint
│   ├── package.json          # Node dependencies and scripts
│   └── vite.config.js        # Vite build tool configuration
└── README.md                 # Project-level documentation (this file)
```

---

## 🚀 Getting Started

### 1. Backend Setup (FastAPI)
Navigate to the `backend` directory:
```bash
cd "RECOMMENDATION SYSTEM/backend"
```

Create a virtual environment (optional but recommended):
```bash
python -m venv venv
# Activate on Windows:
venv\Scripts\activate
# Activate on macOS/Linux:
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Run the server:
```bash
uvicorn main:app --reload
```
The backend API will start at **`http://127.0.0.1:8000`**. You can view the interactive Swagger API documentation at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup (React + Vite)
Open a new terminal and navigate to the `frontend` directory:
```bash
cd "RECOMMENDATION SYSTEM/frontend"
```

Install dependencies:
```bash
npm install
```

Run the development server:
```bash
npm run dev
```
The React frontend will be available at **`http://localhost:5173`** (or the port specified by Vite in the terminal).

---

## 🔌 API Endpoints

- **`GET /`**: Health check.
- **`GET /movies`**: Fetch list of movies (query parameters: `genre`, `search`, `limit`).
- **`GET /movies/{movie_id}`**: Fetch details of a specific movie.
- **`GET /genres`**: List all unique movie genres.
- **`GET /users`**: Get list of all user IDs in the dataset.
- **`GET /recommendations/content/{movie_id}`**: Content-based recommendations for a movie.
- **`GET /recommendations/collaborative/{user_id}`**: Collaborative filtering recommendations for a user.
- **`GET /recommendations/hybrid/{user_id}`**: Weighted hybrid recommendations for a user.
- **`POST /rate`**: Submit a movie rating (updates in-memory ratings database).
