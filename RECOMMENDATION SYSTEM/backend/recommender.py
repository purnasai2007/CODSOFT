"""
Recommendation Engine
Implements three filtering strategies:
  1. Content-Based Filtering  — TF-IDF on genres + title, cosine similarity
  2. Collaborative Filtering  — SVD matrix factorization on user-item ratings
  3. Hybrid                   — Weighted combination of both scores
"""

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from scipy.sparse.linalg import svds


class ContentBasedFilter:
    """Recommends movies similar to a given movie using genre/title features."""

    def __init__(self, movies: pd.DataFrame):
        self.movies = movies.reset_index(drop=True)
        self._build_similarity_matrix()

    def _build_similarity_matrix(self):
        # Build a text feature string combining genres and title tokens
        self.movies["features"] = (
            self.movies["genres"].str.replace("|", " ", regex=False)
            + " "
            + self.movies["title"]
        )
        tfidf = TfidfVectorizer(stop_words="english")
        tfidf_matrix = tfidf.fit_transform(self.movies["features"])
        self.cosine_sim = cosine_similarity(tfidf_matrix, tfidf_matrix)
        # Map movieId → DataFrame index
        self.movie_id_to_idx = {
            row["movieId"]: idx
            for idx, row in self.movies.iterrows()
        }

    def recommend(self, movie_id: int, top_n: int = 10) -> list[dict]:
        """Return top_n movies most similar to movie_id."""
        if movie_id not in self.movie_id_to_idx:
            return []
        idx = self.movie_id_to_idx[movie_id]
        sim_scores = list(enumerate(self.cosine_sim[idx]))
        # Exclude the movie itself
        sim_scores = [(i, s) for i, s in sim_scores if i != idx]
        sim_scores.sort(key=lambda x: x[1], reverse=True)
        top = sim_scores[:top_n]
        results = []
        for i, score in top:
            row = self.movies.iloc[i]
            results.append({
                "movieId": int(row["movieId"]),
                "title": row["title"],
                "genres": row["genres"].split("|"),
                "year": int(row["year"]),
                "avgRating": float(row["avgRating"]),
                "score": round(float(score), 4),
                "method": "content-based",
            })
        return results


class CollaborativeFilter:
    """
    User-based collaborative filtering via SVD (Truncated).
    Predicts ratings for every (user, movie) pair and returns
    top-N unrated movies for a given user.
    """

    def __init__(self, movies: pd.DataFrame, ratings: pd.DataFrame):
        self.movies = movies.reset_index(drop=True)
        self.ratings = ratings
        self._build_model()

    def _build_model(self):
        # Pivot: rows=users, cols=movies, values=ratings (0 where unrated)
        self.user_item = pd.pivot_table(
            self.ratings,
            index="userId",
            columns="movieId",
            values="rating",
            aggfunc="mean",
        ).fillna(0).astype(float)

        self.user_ids = list(self.user_item.index)
        self.movie_ids = list(self.user_item.columns)

        matrix = self.user_item.values.astype(float)

        # Demean each user's ratings
        self.user_ratings_mean = np.mean(matrix, axis=1)
        matrix_demeaned = matrix - self.user_ratings_mean.reshape(-1, 1)

        # SVD with k latent factors (capped by matrix rank)
        k = min(15, min(matrix.shape) - 1)
        U, sigma, Vt = svds(matrix_demeaned, k=k)
        sigma_diag = np.diag(sigma)

        # Reconstruct full predicted ratings
        self.predicted = (
            np.dot(np.dot(U, sigma_diag), Vt) + self.user_ratings_mean.reshape(-1, 1)
        )
        self.predicted_df = pd.DataFrame(
            self.predicted, index=self.user_ids, columns=self.movie_ids
        )

    def recommend(self, user_id: int, top_n: int = 10) -> list[dict]:
        """Return top_n predicted movies for user_id (excluding already rated)."""
        if user_id not in self.user_ids:
            return []

        # Movies this user has already rated
        already_rated = set(
            self.ratings[self.ratings["userId"] == user_id]["movieId"]
        )

        user_preds = self.predicted_df.loc[user_id].copy()
        # Zero out already-rated movies
        for mid in already_rated:
            if mid in user_preds.index:
                user_preds[mid] = -999

        top_movie_ids = user_preds.nlargest(top_n).index.tolist()

        results = []
        for mid in top_movie_ids:
            row = self.movies[self.movies["movieId"] == mid]
            if row.empty:
                continue
            row = row.iloc[0]
            pred_score = float(self.predicted_df.loc[user_id, mid])
            results.append({
                "movieId": int(row["movieId"]),
                "title": row["title"],
                "genres": row["genres"].split("|"),
                "year": int(row["year"]),
                "avgRating": float(row["avgRating"]),
                "score": round(max(0, min(pred_score / 5.0, 1.0)), 4),
                "predictedRating": round(float(pred_score), 2),
                "method": "collaborative",
            })
        return results


class HybridRecommender:
    """
    Combines collaborative and content-based scores.
    For a given user:
      1. Get collaborative scores for all un-rated movies.
      2. For each candidate, average content similarity to user's top-rated movies.
      3. Final score = alpha * collaborative + (1 - alpha) * content_avg
    """

    def __init__(
        self,
        movies: pd.DataFrame,
        ratings: pd.DataFrame,
        alpha: float = 0.6,
    ):
        self.movies = movies.reset_index(drop=True)
        self.ratings = ratings
        self.alpha = alpha
        self.cf = CollaborativeFilter(movies, ratings)
        self.cb = ContentBasedFilter(movies)

    def recommend(self, user_id: int, top_n: int = 10) -> list[dict]:
        """Return hybrid recommendations for user_id."""
        # Collaborative scores for all movies
        if user_id not in self.cf.user_ids:
            return []

        already_rated = set(
            self.ratings[self.ratings["userId"] == user_id]["movieId"]
        )

        # User's highly-rated movies (rating >= 4)
        user_top = (
            self.ratings[
                (self.ratings["userId"] == user_id)
                & (self.ratings["rating"] >= 4.0)
            ]["movieId"]
            .tolist()
        )

        user_preds = self.cf.predicted_df.loc[user_id].copy()
        for mid in already_rated:
            if mid in user_preds.index:
                user_preds[mid] = -999

        all_movie_ids = [
            mid for mid in self.cf.movie_ids if mid not in already_rated
        ]

        results = []
        for mid in all_movie_ids:
            cf_score = float(user_preds.get(mid, 0))
            cf_norm = max(0, min(cf_score / 5.0, 1.0))

            # Average content similarity to user's top movies
            if user_top:
                cb_scores = []
                for ref_id in user_top[:5]:  # limit to 5 reference movies
                    if ref_id in self.cb.movie_id_to_idx and mid in self.cb.movie_id_to_idx:
                        i = self.cb.movie_id_to_idx[ref_id]
                        j = self.cb.movie_id_to_idx[mid]
                        cb_scores.append(float(self.cb.cosine_sim[i][j]))
                cb_norm = float(np.mean(cb_scores)) if cb_scores else 0.0
            else:
                cb_norm = 0.0

            hybrid = self.alpha * cf_norm + (1 - self.alpha) * cb_norm

            row = self.movies[self.movies["movieId"] == mid]
            if row.empty:
                continue
            row = row.iloc[0]
            results.append({
                "movieId": int(row["movieId"]),
                "title": row["title"],
                "genres": row["genres"].split("|"),
                "year": int(row["year"]),
                "avgRating": float(row["avgRating"]),
                "score": round(hybrid, 4),
                "predictedRating": round(cf_score, 2),
                "method": "hybrid",
            })

        results.sort(key=lambda x: x["score"], reverse=True)
        return results[:top_n]
