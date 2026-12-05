import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "./style.css";
import CircularRating from "./CircularRating";

const CollaborativeBasedPage = () => {
  const { title } = useParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await fetch(`/recommend/collaborative/?title=${encodeURIComponent(title)}`);
        const result = await response.json();
        if (Array.isArray(result)) {
          setMovies(result);
        } else {
          console.error("Response error");
        }
      } catch (error) {
        console.error("No recommendations found");
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [title]);

  return (
    <div className="background">
      <div className="pannel">
        <header className="header-row">
          <div className="header-left" />
          <div className="title-area">
            <h1>RecoMovie</h1>
            <h2>Movie Suggestions Based on Others Like You</h2>
          </div>
          <div className="top-right-buttons">
            <button className="icon-button" onClick={() => navigate("/account")}> 
              <img src="/assets/user.png" alt="User" className="user-icon" />
            </button>
            <button className="icon-button" onClick={() => navigate("/menu")}> 
              <img src="/assets/menu.png" alt="Menu" className="menu-icon" />
            </button>
          </div>
        </header>

        <div className="results-container">
          {loading ? (
            <h2>Finding movies that match your taste...</h2>
          ) : movies.length > 0 ? (
            movies.map((movie) => (
              <div
                key={movie.movie_id}
                className="movie-card"
                onClick={() => navigate(`/movie/${movie.movie_id}`)}
              >
                <div className="movie-details">
                  <h3>{movie.title}</h3>
                  <p>{movie.synopsis || "No synopsis available."}</p>
                </div>
                <div className="movie-gap" />
                <div className="movie-ratings">
                  <div className="rating-area-demo">
                    <CircularRating
                      percentage={movie.vote_score * 10}
                      voteCount={movie.vote_count}
                      size="small"
                    />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <h2>We couldn't find any suggestions right now.</h2>
          )}
        </div>
      </div>
    </div>
  );
};

export default CollaborativeBasedPage;
