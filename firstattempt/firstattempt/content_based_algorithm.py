import numpy as np
import ast
from api.models import Movie
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from datetime import date

stored_movie_data = []
stored_vectors = {}

SIM_WEIGHTS = {
    'genres': 0.3,
    'overview': 0.5, # want to weight synopsis as the most important
    'cast': 0.05,
    'director': 0.05,
    'keywords': 0.05,
    'companies': 0.1
}

def safe_extract_name_list(field):
    # TODO: fix dataset to be clean dictionary
    if not field:
        return []
    if isinstance(field, str):
        try:
            field = ast.literal_eval(field)
        except:
            return []
    if isinstance(field, list):
        return [item.get('name') for item in field if isinstance(item, dict)]
    return []

# if not efficient change back to original
def jaccard_similarity(set1, set2):
    if not set1 and not set2:
        return 0
    return len(set1 & set2) / len(set1 | set2)

def build_movie_cache():
    global stored_movie_data, stored_vectors

    movies = (
        Movie.objects
        .exclude(synopsis__isnull=True)
        .exclude(synopsis='')
        .filter(release_date__year__gte=1970)
        .filter(vote_score__gt=5)
        .filter(runtime__gt=60)
        .order_by('-vote_average')[:25000]
    )

    movie_data = []
    for movie in movies:
        movie_data.append({
        'movie_id': movie.movie_id,
        'title': movie.title,
        'synopsis': movie.synopsis or '',
        'genres': safe_extract_name_list(movie.genres),
        'keywords': safe_extract_name_list(movie.keywords),
        'cast': safe_extract_name_list(movie.top_cast),
        'director': [movie.director] if movie.director else [],
        'companies': [movie.production_company] if movie.production_company else [],
        'vote_average': movie.vote_average,
        'vote_score': movie.vote_score,
        'vote_count': movie.vote_count
        })

    for d in movie_data:
        d['cast_str'] = ' '.join(d['cast'])
        d['director_str'] = ' '.join(d['director'])
        d['keywords_str'] = ' '.join(d['keywords'])
        d['companies_str'] = ' '.join(d['companies'])
        d['genres_set'] = set(d['genres'])

    try:
        stored_vectors = {
            'overview': TfidfVectorizer(stop_words='english').fit_transform([d['synopsis'] for d in movie_data]),
            'cast': CountVectorizer().fit_transform([d['cast_str'] for d in movie_data]),
            'director': CountVectorizer().fit_transform([d['director_str'] for d in movie_data]),
            'keywords': CountVectorizer().fit_transform([d['keywords_str'] for d in movie_data]),
            'companies': CountVectorizer(max_features=50).fit_transform([d['companies_str'] for d in movie_data]),
        }

    except Exception as e:
        print("Vectorisation failed")
        return
    
    stored_movie_data = movie_data
    
    #print("Movies have been saved")

def recommend_content_based(title, top_n=10):
    if not stored_movie_data or not stored_vectors:
        build_movie_cache()

    try:
        target_index = next(i for i, d in enumerate(stored_movie_data) if d['title'].lower() == title.lower())
    except StopIteration:
        return {"Movie title " + title + " not found."}

    target_genres = stored_movie_data[target_index]['genres_set']
    genre_sim = np.array([
        jaccard_similarity(target_genres, d['genres_set'])
        for d in stored_movie_data
    ])

    normalized_genre_sim = genre_sim / genre_sim.max() if genre_sim.max() > 0 else genre_sim

    sim_scores = (
            SIM_WEIGHTS['genres'] * normalized_genre_sim +
            SIM_WEIGHTS['overview'] * cosine_similarity(stored_vectors['overview'][target_index], stored_vectors['overview']).flatten() +
            SIM_WEIGHTS['cast'] * cosine_similarity(stored_vectors['cast'][target_index], stored_vectors['cast']).flatten() +
            SIM_WEIGHTS['director'] * cosine_similarity(stored_vectors['director'][target_index], stored_vectors['director']).flatten() +
            SIM_WEIGHTS['keywords'] * cosine_similarity(stored_vectors['keywords'][target_index], stored_vectors['keywords']).flatten() +
            SIM_WEIGHTS['companies'] * cosine_similarity(stored_vectors['companies'][target_index], stored_vectors['companies']).flatten()
        )
    sim_scores[target_index] = -1

    top_indices = sim_scores.argsort()[::-1][:top_n]
    return [
        {   
            # if content search fails change movie_id to id
            'movie_id': stored_movie_data[i]['movie_id'],
            'title': stored_movie_data[i]['title'],
            'genres': stored_movie_data[i]['genres'],
            'synopsis': stored_movie_data[i]['synopsis'],
            'vote_average': stored_movie_data[i]['vote_average'],
            'vote_score': stored_movie_data[i]['vote_score'],
            'vote_count': stored_movie_data[i]['vote_count'],
            'score': round(sim_scores[i], 3)
        }
        for i in top_indices
    ]
