"""
FastAPI Backend for Movie Recommendation System
Endpoints:
  GET  /movies                             — list all movies (with optional genre filter)
  GET  /movies/{movie_id}                  — movie detail
  GET  /genres                             — all unique genres
  GET  /users                              — all user IDs
  GET  /recommendations/content/{movie_id} — content-based recs
  GET  /recommendations/collaborative/{user_id} — collaborative recs
  GET  /recommendations/hybrid/{user_id}   — hybrid recs
  POST /rate                               — submit a rating (in-memory)
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from data_loader import load_movies, load_ratings, get_all_genres
from recommender import ContentBasedFilter, CollaborativeFilter, HybridRecommender

# ── Bootstrap ─────────────────────────────────────────────────────────────────
app = FastAPI(title="Movie Recommender API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load data once at startup
movies_df = load_movies()
ratings_df = load_ratings()

# Build recommendation engines (expensive, done once)
content_filter = ContentBasedFilter(movies_df)
collab_filter = CollaborativeFilter(movies_df, ratings_df)
hybrid_recommender = HybridRecommender(movies_df, ratings_df)


# ── Schemas ───────────────────────────────────────────────────────────────────
class RatingRequest(BaseModel):
    userId: int
    movieId: int
    rating: float  # 0.5 – 5.0


# ── Helpers ───────────────────────────────────────────────────────────────────
def movie_to_dict(row) -> dict:
    return {
        "movieId": int(row["movieId"]),
        "title": row["title"],
        "genres": row["genres"].split("|"),
        "year": int(row["year"]),
        "avgRating": float(row["avgRating"]),
    }


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "Movie Recommender API is running 🎬"}


@app.get("/genres")
def get_genres():
    return {"genres": get_all_genres(movies_df)}


@app.get("/users")
def get_users():
    user_ids = sorted(ratings_df["userId"].unique().tolist())
    return {"users": user_ids}


@app.get("/movies")
def get_movies(
    genre: str = Query(None, description="Filter by genre"),
    search: str = Query(None, description="Search by title"),
    limit: int = Query(60, ge=1, le=200),
):
    df = movies_df.copy()
    if genre:
        df = df[df["genres"].str.contains(genre, case=False, na=False)]
    if search:
        df = df[df["title"].str.contains(search, case=False, na=False)]
    df = df.head(limit)
    return {"movies": [movie_to_dict(row) for _, row in df.iterrows()]}


@app.get("/movies/{movie_id}")
def get_movie(movie_id: int):
    row = movies_df[movies_df["movieId"] == movie_id]
    if row.empty:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie_to_dict(row.iloc[0])


@app.get("/recommendations/content/{movie_id}")
def recommend_content(movie_id: int, top_n: int = Query(10, ge=1, le=30)):
    row = movies_df[movies_df["movieId"] == movie_id]
    if row.empty:
        raise HTTPException(status_code=404, detail="Movie not found")
    recs = content_filter.recommend(movie_id, top_n=top_n)
    return {
        "basedOn": movie_to_dict(row.iloc[0]),
        "recommendations": recs,
        "method": "content-based",
    }


@app.get("/recommendations/collaborative/{user_id}")
def recommend_collaborative(user_id: int, top_n: int = Query(10, ge=1, le=30)):
    user_ids = ratings_df["userId"].unique().tolist()
    if user_id not in user_ids:
        raise HTTPException(status_code=404, detail="User not found")
    recs = collab_filter.recommend(user_id, top_n=top_n)
    return {
        "userId": user_id,
        "recommendations": recs,
        "method": "collaborative",
    }


@app.get("/recommendations/hybrid/{user_id}")
def recommend_hybrid(user_id: int, top_n: int = Query(10, ge=1, le=30)):
    user_ids = ratings_df["userId"].unique().tolist()
    if user_id not in user_ids:
        raise HTTPException(status_code=404, detail="User not found")
    recs = hybrid_recommender.recommend(user_id, top_n=top_n)
    return {
        "userId": user_id,
        "recommendations": recs,
        "method": "hybrid",
    }


@app.post("/rate")
def rate_movie(req: RatingRequest):
    global ratings_df, collab_filter, hybrid_recommender
    if req.rating < 0.5 or req.rating > 5.0:
        raise HTTPException(status_code=400, detail="Rating must be between 0.5 and 5.0")
    movie_exists = not movies_df[movies_df["movieId"] == req.movieId].empty
    if not movie_exists:
        raise HTTPException(status_code=404, detail="Movie not found")

    import pandas as pd

    # Upsert rating (update if exists, insert if new)
    mask = (ratings_df["userId"] == req.userId) & (ratings_df["movieId"] == req.movieId)
    if mask.any():
        ratings_df.loc[mask, "rating"] = req.rating
    else:
        new_row = pd.DataFrame([{"userId": req.userId, "movieId": req.movieId, "rating": req.rating}])
        ratings_df = pd.concat([ratings_df, new_row], ignore_index=True)

    # Rebuild models with new rating
    collab_filter = CollaborativeFilter(movies_df, ratings_df)
    hybrid_recommender = HybridRecommender(movies_df, ratings_df)

    return {"message": "Rating saved successfully", "userId": req.userId, "movieId": req.movieId, "rating": req.rating}
