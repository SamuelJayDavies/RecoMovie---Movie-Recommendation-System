"""
URL configuration for firstattempt project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from api import views

from rest_framework.authtoken.views import obtain_auth_token

urlpatterns = [
    path('api/token-login/', obtain_auth_token, name='token-login'),
    path('admin/', admin.site.urls),
    path('', views.homepage),
    path('about/', views.about),
    # Remove this path when safe to do so
    path('api/demographic/', views.recommend_demographic_movie, name='recommend_demographic_movies'),

    # User authentication and logging
    path('api/signup/', views.signup, name='signup'),
    path('api/login/', views.login, name='login'),
    path('api/logout/', views.logout, name='logout'),

    # Paths for movie recommendations
    path('api/quick-recommend/<str:category>/<str:subcategory>', views.quick_recommend_result, name='quick_recommend'),

    path('api/autocomplete/', views.autocomplete, name='autocomplete'),
    path('api/movie/<int:movie_id>', views.movie_details, name='movie_detail'),
    path('api/rate/<int:movie_id>', views.rate_movie, name='rate_movie'),
    path("api/user-rating/<int:movie_id>", views.get_user_rating),

    path("api/featured/<str:category_slug>/", views.featured_movies_by_category, name="featured_movies_by_category"),

    path('recommend/collaborative/', views.collaborative_recommendation_view, name='collaborative-recommendation'),
    path('recommend/', views.recommend_movies_view, name='recommend-movies'),
]
