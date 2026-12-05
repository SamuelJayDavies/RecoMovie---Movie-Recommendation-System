from django.core.management.base import BaseCommand
from api.models import Movie
from firstattempt.recommender_algorithms import get_demographic_recommendation, initalise_demographic_recommendations
import pandas as pd
from datetime import datetime

import ast

class Command(BaseCommand):

    def parse_director(self, crew):
        try:
            crew = ast.literal_eval(crew)
            directors = [i['name'] for i in crew if i['job'] == 'Director']
            return directors
        except:
            return []

    def handle(self, *args, **kwargs):
        initalise_demographic_recommendations()
        top_movies = get_demographic_recommendation(None)

        # ensure top movies are sorted
        top_movies = top_movies.sort_values('score', ascending=False, na_position='last')
        Movie.objects.all().delete()

        for _, row in top_movies.iterrows():
            safe_director = ', '.join(self.parse_director(row['crew']))

            release_date = pd.to_datetime(row['release_date'], errors='coerce')
            safe_date = release_date.date() if pd.notna(release_date) else datetime.today().date()

            safe_runtime = int(row['runtime']) if pd.notna(row.get('runtime')) else 0
            safe_vote_count = int(row['vote_count']) if pd.notna(row.get('vote_count')) else 0

            Movie.objects.create(
                title=row['title'],
                synopsis=row.get('overview', '') or '',
                poster=row.get('poster_path', ''),
                genres=row.get('genres', []),
                director=safe_director,
                top_cast=row.get('cast', []),
                production_company=row.get('production_companies', []),
                release_date=safe_date,
                vote_count=safe_vote_count,
                vote_average=float(row['vote_average']) if pd.notna(row.get('vote_average')) else 0.0,
                vote_score=float(row['score']) if pd.notna(row.get('score')) else 0.0,
                popularity=float(row.get('popularity', 0.0)) if pd.notna(row.get('popularity')) else 0.0,
                keywords=row.get('keywords', []),
                runtime=safe_runtime,
                language=row.get('original_language', 'English')
            )

        self.stdout.write(self.style.SUCCESS("New movies have been saved to the database."))
