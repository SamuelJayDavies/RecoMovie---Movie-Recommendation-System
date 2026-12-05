#from django.http import HttpResponse
import numpy as np
import pandas as pd
import json

from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated


from django.shortcuts import render
from django.http import JsonResponse
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Avg, Q

from firstattempt.recommender_algorithms import initialise_recommendation_algorithms, get_demographic_recommendation
from firstattempt.content_based_algorithm import recommend_content_based
from firstattempt.collaborative_based_algorithm import recommend_movies_collaborative
from .models import User, Movie, Rating

from rest_framework.authtoken.models import Token

import logging


def recommend_demographic_movie(request):
    try:
        initialise_recommendation_algorithms()
        recommendations = get_demographic_recommendation(None)

        if isinstance(recommendations, pd.DataFrame):
            clean_recommendations = recommendations.replace({np.nan: None})
            final_recommendations = clean_recommendations.to_dict(orient='records')
        else:
            final_recommendations = recommendations 
        return JsonResponse({'recommendations': final_recommendations})
    except Exception as e:
        return JsonResponse({'Error': str(e)}, status=500)
    
def homepage(request):
    #return HttpResponse("Hello World! I'm Home.")
    return render(request, 'home.html')

def about(request):
    #return HttpResponse("About Me!")
    return render(request, 'about.html')

@csrf_exempt 
@api_view(['POST'])
def signup(request):
    username = request.data.get('username')
    password = request.data.get('password')
    email = request.data.get('email')
    dob = request.data.get('dob')

    if username and password and email and dob:
        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already taken'}, status=400)
        
        user = User.objects.create_user(username=username, email=email, dob=dob, password=password)
        user.dob = dob
        user.save()

        token, _ = Token.objects.get_or_create(user=user)
        return Response({'message': 'User created successfully', 'token': token.key}, status=201)
    else:
        return Response({'error': 'All fields are required'}, status=400)

@csrf_exempt
@api_view(['POST'])
def login_view(request):
    email = request.data.get('email')
    password = request.data.get('password')

    user = authenticate(request, email=email, password=password)
    if user is not None:
        login(request, user)
        return Response({'message': 'Login successful'}, status=200)
    else:
        return Response({'error': 'Invalid credentials'}, status=401)

@csrf_exempt
@api_view(['POST'])
def logout_view(request):
    logout(request)
    return Response({'message': 'Logout successful'}, status=200)

logger = logging.getLogger(__name__)

@csrf_exempt
def autocomplete(request):
    query = request.GET.get("q", "")
    if query:
        movies = Movie.objects.filter(title__icontains=query).values("movie_id", "title")[:10]
        return JsonResponse(list(movies), safe=False)
    return JsonResponse([], safe=False)
    
@csrf_exempt
def movie_details(request, movie_id):
    try:
        movie = Movie.objects.get(movie_id=movie_id)
        movie_data = {
            "title": movie.title,
            "poster": movie.poster,
            "vote_score": movie.vote_score,
            "vote_count": movie.vote_count,
            "genres": movie.genres,
            "release_date": movie.release_date,
            "synopsis": movie.synopsis,
            "director": movie.director,
            "top_cast": movie.top_cast,
            "production_company": movie.production_company,
            "keywords": movie.keywords,
        }
        return JsonResponse(movie_data, safe=False)
    except Movie.DoesNotExist:
        return JsonResponse({"Movie could not be found"}, safe=False, status=404)
    
def featured_movies_by_category(request, category_slug):
    category_slug = category_slug.lower()

    if category_slug == "top-rated":
        movies = Movie.objects.order_by('-vote_score')[:50]
    elif category_slug == "marvel":
        movies = Movie.objects.filter(production_company__icontains="Marvel").order_by('-vote_score')[:50]
    elif category_slug == "disney":
        movies = Movie.objects.filter(production_company__icontains="Disney").order_by('-vote_score')[:50]
    elif category_slug == "star-wars":
        movies = Movie.objects.filter(
            Q(keywords__icontains="jedi") | Q(title__icontains="Star Wars")).order_by('-vote_score')[:50]
    elif category_slug == "pixar":
        movies = Movie.objects.filter(production_company__icontains="Pixar").order_by('-vote_score')[:50]
    elif category_slug == "harry-potter":
        movies = Movie.objects.filter(title__icontains="Harry Potter").order_by('-vote_score')[:50]
    elif category_slug == "most-popular":
        movies = Movie.objects.order_by('-popularity')[:50]
    elif category_slug == "dc":
        movies = Movie.objects.filter(production_company__icontains="dc").order_by('-vote_score')[:50]
    elif category_slug == "james-bond":
        movies = Movie.objects.filter(title__icontains="James Bond").order_by('-vote_score')[:50]
    else:
        return JsonResponse({'error': 'Unknown category'}, status=400)

    data = [
        {
            "movie_id": movie.movie_id,
            "title": movie.title,
            "synopsis": movie.synopsis,
            "poster": movie.poster,
            "vote_score": movie.vote_score,
            "vote_count": movie.vote_count,
        }
        for movie in movies
    ]
    return JsonResponse({'movies': data})

@api_view(['GET'])
def recommend_movies_view(request):
    title = request.GET.get('title')
    if not title:
        return Response({'error': 'Please provide a movie title in the query parameter ?title='},
                        status = 404)
    
    result = recommend_content_based(title)
    if isinstance(result, dict) and 'error' in result:
        return Response(result, status=404)
    
    return Response(result)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def rate_movie(request, movie_id):
    try:
        movie = Movie.objects.get(movie_id=movie_id)
        rating_value = float(request.data.get('rating'))

        rating_obj, created = Rating.objects.update_or_create(
            user=request.user,
            movie=movie,
            defaults={'rating': rating_value}
        )

        if created:
            movie.vote_count += 1 # Test for ACID compliance

        total_score = movie.vote_average * (movie.vote_count - 1 if created else movie.vote_count)
        total_score += rating_value
        movie.vote_average = total_score / movie.vote_count

        movie.save()

        return Response({"Rating saved succesfully"}, status=200)

    except Movie.DoesNotExist:
        return Response({"Movie was not found in the database"}, status=404)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_rating(request, movie_id):
    try:
        movie = Movie.objects.get(movie_id=movie_id)
        rating = Rating.objects.get(user=request.user, movie=movie)
        return Response({'rating': rating.rating}, status=200)
    except Rating.DoesNotExist:
        return Response({'rating': None}, status=200)
    except Movie.DoesNotExist:
        return Response({'error': 'Movie not found'}, status=404)
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def collaborative_recommendation_view(request):
    title = request.query_params.get('title')
    if not title:
        return Response({'error': 'Missing "title" query parameter.'}, status=400)

    result = recommend_movies_collaborative(title)

    if isinstance(result, dict) and 'error' in result:
        return Response(result, status=404)

    return Response(result)


# Homepage View #
def quick_recommend_result(request, category, subcategory):
    return Response({'category': category, 'subcategory': subcategory, "results": f"Recommended movies for {category} in {subcategory}"})