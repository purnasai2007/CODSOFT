import pandas as pd
import os

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")


def load_movies() -> pd.DataFrame:
    """Load movies dataset."""
    path = os.path.join(DATA_DIR, "movies.csv")
    movies = pd.read_csv(path)
    movies["genres_list"] = movies["genres"].apply(lambda x: x.split("|"))
    return movies


def load_ratings() -> pd.DataFrame:
    """Load ratings dataset."""
    path = os.path.join(DATA_DIR, "ratings.csv")
    ratings = pd.read_csv(path)
    return ratings


def get_all_genres(movies: pd.DataFrame) -> list:
    """Extract all unique genres from the dataset."""
    all_genres = set()
    for genres in movies["genres_list"]:
        all_genres.update(genres)
    return sorted(list(all_genres))
