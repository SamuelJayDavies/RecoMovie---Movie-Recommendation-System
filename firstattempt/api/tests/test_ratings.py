from django.test import TestCase
from api.models import User, Movie, Rating

from datetime import date

class RatingTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            email = "testemail@gmail.com",
            dob = date(1974,1,12),
            password='testpassword'
        )
        self.movie = Movie.objects.first()

    def test_rating_made(self):
        num_of_ratings = Rating.objects.count()

        Rating.objects.create(user=self.user, movie=self.movie, rating=4.5)

        self.assertEqual(Rating.objects.count(), num_of_ratings + 1)
