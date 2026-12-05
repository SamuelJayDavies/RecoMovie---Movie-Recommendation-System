import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import "./style.css";
import CircularRating from "./CircularRating";

const TopRatedPage = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { slug } = useParams();

  useEffect(() => {
    const fetchCategoryData = async () => {
      try {
        const response = await fetch(`/api/featured/${slug}/`);
        const result = await response.json();

        if (result && result.movies) {
          setMovies(result.movies);
        } else {
          console.warn("Unexpected API response:" + result);
        }

      } catch (err) {
        console.error("Fetch failed for slug:" + slug);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryData();
  }, [slug]);

  return (
    <div className="background">
      <div className="pannel">
        <header className="header-row">
          <div className="header-left" />
          <div className="title-area">
            <h1>RecoMovie</h1>
            <h2>-- Top Rated Movies --</h2>
          </div>
          <div className="top-right-buttons">
            <button
              className="icon-button"
              onClick={() => navigate("/account")}
            >
              <img
                src="../assets/user.png"
                alt="User Icon"
                className="user-icon"
              />
            </button>
            <button
              className="icon-button"
              onClick={() => navigate("/menu")}
            >
              <img
                src="../assets/menu.png"
                alt="Menu Icon"
                className="menu-icon"
              />
            </button>
          </div>
        </header>

        <div className="results-container">
          {loading ? (
            <h2>Loading top rated movies...</h2>
          ) : movies && movies.length ? (
            movies.map((movie) => {
              const id = movie.movie_id || movie.id;

              // TODO: fix inconsistent API keys (some use movie_id, some id)
              return (
                <div
                  key={id}
                  className="movie-card"
                  onClick={() => navigate(`/movie/${id}`)}
                >
                  <div className="movie-details">
                    <h3>{movie.title}</h3>
                    <p>{movie.synopsis || "No synopsis available."}</p>
                  </div>
                  <div className="movie-gap" />
                  <div className="movie-ratings">
                    <div className="rating-area-demo">
                      <CircularRating
                        percentage={movie.vote_score ? movie.vote_score * 10 : 0}
                        voteCount={movie.vote_count}
                        size="small"
                      />
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <h2>No top rated movies found.</h2>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopRatedPage;