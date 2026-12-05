import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "./style.css";
import CircularRating from "./CircularRating";

const ContentBasedPage = () => {
  const { title } = useParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchContentBasedMovies = async () => {
      try {
        const res = await fetch(
          `/recommend/?title=${encodeURIComponent(title)}`
        );
        const data = await res.json();
        setMovies(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch similar movies");
      } finally {
        setLoading(false);
      }
    };

    fetchContentBasedMovies();
  }, [title]);

  return (
    <div className="background">
      <div className="pannel">
        <header className="header-row">
          <div className="header-left" />
          <div className="title-area">
            <h1>RecoMovie</h1>
            <h2>-- Content Based Movie --</h2>
          </div>
          <div className="top-right-buttons">
            <button
              className="icon-button"
              onClick={() => navigate("/account")}
            >
              <img
                src="/assets/user.png"
                alt="User Icon"
                className="user-icon"
              />
            </button>
            <button className="icon-button" onClick={() => navigate("/menu")}>
              <img
                src="/assets/menu.png"
                alt="Menu Icon"
                className="menu-icon"
              />
            </button>
          </div>
        </header>

        <div className="results-container">
          {loading ? (
            <h2>Loading similar movies... (this only takes a while the first time)</h2>
          ) : movies.length > 0 ? (
            movies.map((movie) => (
              <div
                key={movie.movie_id}
                className="movie-card"
                onClick={() => navigate(`/movie/${movie.movie_id}`)}
              >
                <div className="movie-details">
                  <h3>{movie.title}</h3>
                  <p>{movie.synopsis}</p>
                </div>
                <div className="movie-gap"></div>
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
            <h2>No similar movies found.</h2>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentBasedPage;
