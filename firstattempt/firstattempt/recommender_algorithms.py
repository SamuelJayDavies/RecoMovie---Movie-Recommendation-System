import numpy as np
import pandas as pd 
import json
import ast
import matplotlib.pyplot as plt

from sklearn.metrics.pairwise import cosine_similarity, linear_kernel
from scipy.sparse import csr_matrix
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from pathlib import Path

# This will get the current path relative to the file and not the directory of the runtime
BASE_DIR = Path(__file__).resolve().parent / 'data'
MOVIES_PATH = BASE_DIR / 'movies_metadata.csv'
CREDITS_PATH = BASE_DIR / 'credits.csv'
KEYWORD_PATH = BASE_DIR / 'keywords.csv'

movies = pd.read_csv(MOVIES_PATH)
credits = pd.read_csv(CREDITS_PATH)
keywords = pd.read_csv(KEYWORD_PATH)

movies = movies[movies['id'].apply(lambda x: str(x).isdigit())]
movies['id'] = movies['id'].astype(int)

credits['id'] = credits['id'].astype(int)
keywords['id'] = keywords['id'].astype(int)

movies_df = movies.merge(credits, on='id')
movies_df = movies_df.merge(keywords, on='id')

# -- PRE-PROCESSING -- #
def parse_json_names(field):
    try:
        items = json.loads(field)
        return [x.get('name', '') for x in items if isinstance(x, dict)]
    except:
        return []

def extract_director(crew_str):
    try:
        crew = json.loads(crew_str)
        for person in crew:
            if person.get('job') == 'Director':
                return person.get('name', '')
    except:
        pass
    return ''

def extract_top_cast(cast_str):
    try:
        cast = json.loads(cast_str)
        return ' '.join([actor.get('name', '') for actor in cast[:3]])
    except:
        return ''

def initialise_dataframes():
  movies_df['genres_list'] = movies_df['genres'].apply(parse_json_names)
  movies_df['overview'] = movies_df['overview'].fillna('')
  movies_df['director'] = movies_df['crew'].apply(extract_director)
  movies_df['top_cast'] = movies_df['cast'].apply(extract_top_cast)
  movies_df['soup'] = (movies_df['director'] + ' ' + movies_df['top_cast'] + ' ' + 
                         movies_df['keywords'].fillna('')).str.lower()

def initialise_recommendation_algorithms():
  global is_initialised
  if not is_initialised:
    # Axis 1 applies the weighted rating to the columns
    movies_df['score'] = movies_df.apply(weighted_rating, axis=1)
    initialise_dataframes()
    is_initialised = True

def initalise_demographic_recommendations():
   movies_df['score'] = movies_df.apply(weighted_rating, axis=1)
   initialise_dataframes()

# -- DEMOGRAPHIC FILTERING -- #

def weighted_rating(x):
  v = x['vote_count']
  m = movies_df['vote_count'].quantile(0.8)
  r = x['vote_average']
  c = movies_df['vote_average'].mean()
  return (v/(v+m) * r) + (m/(m+v) * c)

# Add number of films if you have the time
def get_demographic_recommendation(filtering_options):
  if filtering_options is None:
    return(movies_df.sort_values('score', ascending=False))
  else:
    # Cycle here through all the filtering options
    return(movies_df.sort_values('score', ascending=False))

# -- MAIN TESTING METHOD -- #

def main():
  initialise_recommendation_algorithms()