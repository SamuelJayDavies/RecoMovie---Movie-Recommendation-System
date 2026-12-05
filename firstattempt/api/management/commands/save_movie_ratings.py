from django.core.management.base import BaseCommand
from api.models import CollaborativeRating
import pandas as pd

from pathlib import Path

class Command(BaseCommand):
    def handle(self, *args, **kwargs):
        BASE_DIR = Path(__file__).resolve().parent.parent.parent.parent / 'firstattempt' / 'data'
        RATING_PATH = BASE_DIR / 'ratings.csv'
        ratings = pd.read_csv(RATING_PATH)
        CollaborativeRating.objects.all().delete()

        for _, row in ratings.iterrows():
            
            CollaborativeRating.objects.create(
                userId=row['userId'],
                movieId=row['movieId'],
                rating=row['rating']
            )

        #self.stdout.write(self.style.SUCCESS("New ratings have been saved to the database."))