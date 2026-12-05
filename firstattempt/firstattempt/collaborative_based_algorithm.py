import pandas as pd
import numpy as np
from scipy.sparse import csr_matrix
from sklearn.metrics.pairwise import cosine_similarity

from api.models import CollaborativeRating, Movie

ratings_qs = CollaborativeRating.objects.all().values('userId', 'movieId', 'rating')
ratings_df = pd.DataFrame(list(ratings_qs))

movie_rating_counts = ratings_df['movieId'].value_counts()
popular_movie_ids = movie_rating_counts[movie_rating_counts >= 75].index
ratings_df = ratings_df[ratings_df['movieId'].isin(popular_movie_ids)]

# Makes the matrix mroe compact by using index mappings
user_mapper = {user_id: idx for idx, user_id in enumerate(ratings_df['userId'].unique())}
movie_mapper = {movie_id: idx for idx, movie_id in enumerate(ratings_df['movieId'].unique())}
inverse_movie_mapper = {idx: movie_id for movie_id, idx in movie_mapper.items()}

user_index = ratings_df['userId'].map(user_mapper)
movie_index = ratings_df['movieId'].map(movie_mapper)

# TODO: Use sparse matrix again for better performance
user_item_sparse = csr_matrix((ratings_df['rating'], (user_index, movie_index)))
movie_user_sparse = user_item_sparse.T

movie_similarity = cosine_similarity(movie_user_sparse)

movie_ids = ratings_df['movieId'].unique()
movies_qs = Movie.objects.filter(movie_id__in=movie_ids).values('movie_id', 'title')
movies_df = pd.DataFrame(list(movies_qs))

title_to_movie_id = pd.Series(movies_df['movie_id'].values, index=movies_df['title']).to_dict()
movie_id_to_title = pd.Series(movies_df['title'].values, index=movies_df['movie_id']).to_dict()

def recommend_movies_collaborative(title, top_n=10):
    if title not in title_to_movie_id:
        return "Movie title "  +  title + " not found."

    movie_id = title_to_movie_id[title]
    if movie_id not in movie_mapper:
        return "Movie id "  +  movie_id + " not found."

    movie_idx = movie_mapper[movie_id]
    sim_scores = movie_similarity[movie_idx].copy()
    sim_scores[movie_idx] = -1 

    top_indices = sim_scores.argsort()[::-1][:top_n]
    recommended_movie_ids = [inverse_movie_mapper[i] for i in top_indices]

    movies = Movie.objects.filter(movie_id__in=recommended_movie_ids)

    results = []
    for movie in movies:
        results.append({
            "movie_id": movie.movie_id,
            "title": movie.title,
            "synopsis": movie.synopsis,
            "poster": movie.poster,
            "vote_score": movie.vote_score,
            "vote_count": movie.vote_count,
            "genres": movie.genres,
            "release_date": movie.release_date,
            "director": movie.director,
            "top_cast": movie.top_cast,
            "production_company": movie.production_company,
            "keywords": movie.keywords,
        })

    return results
