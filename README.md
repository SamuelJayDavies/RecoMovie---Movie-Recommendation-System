# Movie Recommendation System

A full-stack movie discovery and recommendation application developed as my final-year BEng Software Engineering project at Swansea University.

The project explores three approaches to movie recommendation: popularity-based ranking (referred to as demographic filtering in the original project), content-based filtering and item-item collaborative filtering. A React interface connects these approaches to a Django REST API and a PostgreSQL database.

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?logo=django&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white)

## Overview

The aim was to investigate how different recommendation techniques can support movie discovery and integrate those techniques into an interactive web application.

The application includes implementations of:

- Featured movie categories, popularity rankings and top-rated films.
- Similar-movie recommendations based on textual and categorical metadata.
- Item-item recommendations based on historical user ratings.
- Movie search with autocomplete and detailed movie information.
- User registration, token-based authentication and movie rating functionality.

This repository preserves the academic implementation. Some workflows require further fixes and the original datasets before they can be reproduced end to end.

## Recommendation approaches

| Approach | Method | Input |
| --- | --- | --- |
| Popularity-based | Weighted rating and category-based rankings | Average rating, vote count, popularity and metadata |
| Content-based | TF-IDF, count vectorisation, cosine similarity and Jaccard similarity | Synopsis, genres, cast, director, keywords and production companies |
| Collaborative | Item-item cosine similarity over a sparse user-item ratings matrix | Historical movie ratings |

### 1. Popularity-based filtering

Movies are ranked using a weighted rating that balances the average rating against the number of votes. The original scoring function uses the dataset-wide mean rating and the 80th percentile of vote counts to reduce the influence of films with relatively few ratings.

Featured categories also support browsing by franchise, production company and popularity. This is non-personalised ranking, rather than demographic profiling of individual users.

### 2. Content-based filtering

Movie synopses are transformed into TF-IDF vectors. Cast, director, keywords and production companies are represented using count vectorisation; genres are compared using Jaccard similarity.

The final recommendation score is a weighted combination of individual feature similarities:

| Feature | Weight |
| --- | ---: |
| Synopsis | 50% |
| Genres | 30% |
| Production companies | 10% |
| Cast | 5% |
| Director | 5% |
| Keywords | 5% |

The implementation caches movie metadata and feature vectors and filters its candidate pool to a maximum of 25,000 movies meeting the configured criteria.

### 3. Collaborative filtering

Historical ratings are represented as a sparse user-item matrix using SciPy. Movies with fewer than 75 ratings are excluded, and cosine similarity between movie rating vectors is used to identify related titles.

The implementation is item-based rather than a personalised model trained on a newly registered user's preferences. The mapping between the ratings dataset and stored movie identifiers, and preservation of ranked results, need verification.

## Architecture

```mermaid
flowchart TD
    A[React web interface] --> B[Django REST API]
    B --> C[Popularity and category ranking]
    B --> D[Content-based filtering]
    B --> E[Item-item collaborative filtering]
    B --> F[(PostgreSQL)]
    C --> F
    D --> F
    E --> F
    G[Movie metadata and historical rating CSVs] --> H[Django management commands]
    H --> F
    G --> C
```

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, JavaScript, React Router, CSS, Axios |
| Backend | Python, Django, Django REST Framework |
| Recommendation algorithms | pandas, NumPy, scikit-learn, SciPy |
| Database | PostgreSQL |
| Authentication | Django REST Framework token authentication |
| Movie imagery | TMDB image URLs and local assets |

## Repository structure

```text
Third-Year-Project/
├── firstattempt/                       # Django backend
│   ├── manage.py
│   ├── api/
│   │   ├── models.py                  # Users, movies and ratings
│   │   ├── views.py                   # API request handlers
│   │   ├── urls.py                    # API routes
│   │   ├── migrations/
│   │   ├── management/commands/       # Dataset import commands
│   │   └── tests/
│   └── firstattempt/
│       ├── settings.py
│       ├── recommender_algorithms.py  # Popularity-based scoring
│       ├── content_based_algorithm.py
│       ├── collaborative_based_algorithm.py
│       └── data/                      # Dataset location (CSV files omitted)
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   └── App.js
    ├── package.json
    └── package-lock.json
```

Generated dependencies and cache files are omitted from this diagram.

## Data and local setup

**Reproducibility status:** The original datasets were removed before academic submission due to upload size limits. The original dissertation contains dataset references; those references and versions still need to be documented here. A clean-clone installation has not been verified.

The backend expects the following files in `firstattempt/firstattempt/data/`:

| File | Purpose |
| --- | --- |
| `movies_metadata.csv` | Movie metadata and rating aggregates |
| `credits.csv` | Cast and crew information |
| `keywords.csv` | Movie keywords |
| `ratings.csv` | Historical user-movie ratings |

### Prerequisites

- Python (the original Django settings were generated with Django 5.1.5).
- Node.js and npm.
- A local PostgreSQL database.
- The four CSV datasets and a verified mapping between movie identifiers in the datasets.

### Backend

A dependency manifest and environment-based settings still need to be added. The principal Python dependencies can be installed into a virtual environment as a starting point:

```bash
cd firstattempt
python -m venv .venv
```

Activate the environment (`.venv\Scripts\activate` on Windows or `source .venv/bin/activate` on macOS/Linux), then install:

```bash
python -m pip install "Django==5.1.5" djangorestframework django-cors-headers psycopg2-binary pandas numpy scikit-learn scipy matplotlib
```

Configure the PostgreSQL connection in the Django settings using local development credentials. Before running the commands below, move import-time database queries and CSV loading to explicit initialisation functions so Django can migrate an empty database.

The intended database initialisation and server workflow is:

```bash
python manage.py migrate
python manage.py save_demographic_movies
python manage.py save_movie_ratings
python manage.py runserver
```

**Warning:** The current import commands delete existing movie or collaborative rating records before importing. Use a disposable development database; do not run these against a database containing data you wish to keep.

The backend's default development address is `http://127.0.0.1:8000`.

### Frontend

From the repository root:

```bash
cd frontend
npm ci
npm start
```

The frontend imports Axios, which currently appears in the root package manifest rather than the frontend manifest. Add Axios to the frontend's dependencies and regenerate its lockfile before relying on an independent frontend installation.

The development frontend runs at `http://localhost:3000` and is configured to proxy relative backend requests to port 8000.

## Selected API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/signup/` | Register a user |
| POST | `/api/token-login/` | Obtain an authentication token |
| GET | `/api/autocomplete/?q=...` | Search movie titles |
| GET | `/api/movie/<movie_id>` | Retrieve movie details |
| GET | `/api/featured/<category_slug>/` | Browse a featured category |
| GET | `/recommend/?title=...` | Content-based recommendations |
| GET | `/recommend/collaborative/?title=...` | Collaborative recommendations (token required) |
| POST | `/api/rate/<movie_id>` | Submit a rating (token required) |
| GET | `/api/user-rating/<movie_id>` | Retrieve a user's rating (token required) |

These routes describe the existing implementation, not a verified production API.

## Limitations and future improvements

- Restore dataset provenance and validate cross-dataset movie identifiers.
- Make installation reproducible with pinned Python dependencies and environment-based configuration.
- Move recommendation initialisation out of module imports and avoid a dense all-pairs similarity matrix.
- Correct registration, authentication, rating updates and recommendation error handling.
- Add deterministic unit tests and an offline evaluation comparing recommendation quality and runtime, using suitable baselines and ranking metrics.

## Academic context

Developed by Samuel Davies as a final-year BEng Software Engineering project at Swansea University. The repository documents an academic exploration of recommender systems and full-stack software development, rather than a production-ready service.
