import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import axios from "axios";

import "./style.css";
import CircularRating from "./CircularRating";

const MovieDetailPage = () => {

  const navigate = useNavigate();
  const {movie_id} = useParams();
  const [currentMovie, setCurrentMovie] = useState(null);

  const [userRating, setUserRating] = useState(null);
  const [newRating, setNewRating] = useState(null);

  const isLoggedIn = !!localStorage.getItem("authToken");
  console.log("isLoggedIn", isLoggedIn);

  const TESTING_GENRES = [
    "Action",
    "Comedy",
    "Drama",
    "Satire",
    "Political",
    "Violence"
  ]

  const TESTING_KEYWORDS = [
    "Gotham",
    "Clown",
    "Society",
    "Madness",
    "Isolation",
    "Connection",
    "Crime",
    "Dark Humor",
    "Mental Health",
    "Transformation",
    "Identity",
    "Violence"
  ]

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        const response = await axios.get(`/api/movie/${movie_id}`);
        setCurrentMovie(response.data);
      } catch (error) {
        console.error("Error fetching movie:", error);
        alert("Failed to fetch movie details. Please try again later.");
        navigate("/quick-recommend");
      }
    };
  
    const fetchUserRating = async () => {
      try {
        const response = await axios.get(`/api/user-rating/${movie_id}`, {
          headers: { Authorization: `Token ${localStorage.getItem("authToken")}` },
        });
        if (response.data.rating !== null) {
          setUserRating(response.data.rating);
          setNewRating(response.data.rating);
        }
      } catch (error) {
        console.error("Failed to fetch user rating", error);
      }
    };
  
    fetchMovie();
  
    if (isLoggedIn) {
      fetchUserRating();
    }
  }, [movie_id, navigate, isLoggedIn]);

  const generateSlug = (category) => category.toLowerCase().replace(/ /g, '-');

  const CategoryButton = ({ label, onClick }) => (
    <button className={`category-button ${generateSlug(label)}`} onClick={() => onClick(label)}>
      <span className="category-label">{label}</span>
    </button>
  );

  const handleSubmitRating = async () => {
    try {
      await axios.post(
        `/api/rate/${movie_id}`,
        { rating: newRating },
        { headers: { Authorization: `Token ${localStorage.getItem("authToken")}` } }
      );
      setUserRating(newRating);
      alert("Rating submitted!");
    } catch (error) {
      console.error("Failed to submit rating", error);
    }
  };

  if (!currentMovie) return <div className="background"><div className="pannel"><h2>Loading movie...</h2></div></div>;

  const parseData = (data) => {
    if (!data) {
      return [];
    } else if (Array.isArray(data)) {
      return data;
    } else if (typeof data === "string") {
      try {
        const fixed = data.replace(/'/g, '"');
        return JSON.parse(fixed);
      } catch (e) {
        console.error("Failed to parse data:", e);
        return [];
      }
    } else {
      return [];
    }
  };

  const parsedGenres = parseData(currentMovie?.genres);
  const parsedProductionCompanies = parseData(currentMovie?.production_company);
  const parsedKeywords = parseData(currentMovie?.keywords);

  return (
    <div className="background">
        <div className="pannel"> 
        <header className="header-row">
          <div className="header-left" />
          <div className="title-area">
            <h1>RecoMovie</h1>
            <h2>-- Movie Insight --</h2>
          </div>
          <div className="top-right-buttons">
            <button className="icon-button" onClick={() => navigate("/account")}>
              <img src="../assets/user.png" alt="User Icon" className="user-icon" />
            </button>
            <button className="icon-button" onClick={() => navigate("/menu")}>
              <img src="../assets/menu.png" alt="Menu Icon" className="menu-icon" />
            </button>
          </div>
        </header>

        <div className="movie-detail-pannel">
          <div className="movie-core-area">
            <div className="movie-poster">
              <img src={`https://image.tmdb.org/t/p/original/${currentMovie.poster}`} alt="Movie Poster" /> 
            </div>

            <div className="movie-core-info">
              <h1>{currentMovie.title}</h1>
              <div className="rating-area">
                <CircularRating percentage={currentMovie.vote_score * 10} voteCount={currentMovie.vote_count} />
                {isLoggedIn ? (
              <div className="user-rating">
                <h3>Your Rating</h3>
                <p>{userRating ? `${userRating}/10` : "You haven't rated this movie yet."}</p>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.5"
                  value={newRating || ""}
                  onChange={(e) => setNewRating(e.target.value)}
                />
                <button onClick={handleSubmitRating}>Submit Rating</button>
              </div>
            ) : (
              <div className="user-rating">
                <p>
                  <strong>Login to rate this movie.</strong>
                </p>
                <button onClick={() => navigate("/login")}>Go to Login</button>
              </div>
            )}
              </div>
              <div className="genre-area">
                <h2>Genres</h2>
                <ul className="genre-list">
                  {parsedGenres.map((genre) => (
                    <CategoryButton key={genre.id} label={genre.name} />
                  ))}
                  <CategoryButton label={new Date(currentMovie.release_date).getFullYear().toString()} /> 
                </ul>
              </div>
            </div>
          </div>
          <div className="movie-synopsis">
              <h2>Synopsis</h2>
              <p>
                {currentMovie.synopsis ? currentMovie.synopsis : "No synopsis available."}
              </p>
          </div>
          
          <div className="cast-area">
            <div className="director-company-area">
              <h2>Director</h2>
              <div className="cast-pannel">
                <img src="../assets/default-img.jpg" alt="Director" className="cast-image" />
                <h3>{currentMovie.director}</h3>
              </div>
              <h2>Company</h2>
              <div className="cast-pannel">
                <img src="../assets/default-img.jpg" alt="Company" className="cast-image" />
                <h3>{parsedProductionCompanies?.[0]?.name || "Unknown"}</h3>
              </div>
            </div>

            <div className="actor-area">
              {["Joaquin Phoenix", "Robert De Niro", "Zazie Beetz", "Frances Conroy", "Jeff Goldbloom", "Johnny Darks", "Amanda Cerny", "Bob Ross"].map((actor, index) => (
                <div key={index} className="cast-pannel">
                  <img src="../assets/default-img.jpg" alt={actor} className="cast-image" />
                  <h3>{actor}</h3>
                </div>
              ))}
            </div>
          </div>

          <div className="keywords-area">
            <h2>Keywords</h2>
            <ul className="keyword-list">
              {parsedKeywords.map((keyword) => (
                <CategoryButton key={keyword.id} label={keyword.name} size="small"/>
              ))}
            </ul>
          </div>
        </div>
        </div>
    </div>
  );
};

export default MovieDetailPage;
