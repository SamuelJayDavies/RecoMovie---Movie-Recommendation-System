from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager

class UserManager(BaseUserManager):
    def create_user(self, username, email, dob, password=None):
        if not email:
            raise ValueError('Users must have an email address')
        if not username:
            raise ValueError('Users must have a username')
        if not dob:
            raise ValueError('Users must have a date of birth')

        email = self.normalize_email(email)
        user = self.model(
            email=email,
            username=username,
            dob=dob
        )
        user.set_password(password)
        user.save()

class User(AbstractBaseUser):
    user_id = models.AutoField(primary_key=True)
    username = models.CharField(max_length=150, unique=True)
    dob = models.DateField()
    password = models.CharField(max_length=128)
    email = models.EmailField(unique=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'dob']

    objects = UserManager()

class Movie(models.Model):
    movie_id = models.AutoField(primary_key=True)
    title = models.CharField(max_length=255)
    synopsis = models.TextField()
    poster = models.URLField(blank=True, null=True)
    genres = models.JSONField()
    director = models.CharField(max_length=1000)
    top_cast = models.JSONField()
    production_company = models.CharField(max_length=10000)
    release_date = models.DateField()
    vote_count = models.IntegerField(default=0)
    vote_average = models.FloatField(default=0.0)
    vote_score = models.FloatField(default=0.0)
    popularity = models.FloatField(default=0.0)
    keywords = models.JSONField(default=list)
    runtime = models.IntegerField(default=0)
    language = models.CharField(max_length=50, default='English')

class Rating(models.Model):
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    rating = models.FloatField()

    class Meta:
        unique_together = ('movie', 'user')
        ordering = ['-rating']

class CollaborativeRating(models.Model):
    userId = models.IntegerField()
    movieId = models.IntegerField()
    rating = models.FloatField()

    class Meta:
        unique_together = ('userId', 'movieId')