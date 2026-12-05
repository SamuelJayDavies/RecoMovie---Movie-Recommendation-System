import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./style.css";

import SearchBar from "./SearchBar";

const QuickRecommendPage = () => {
  const navigate = useNavigate();

  const demographic_categories = ["Featured", "Genre", "Actor", "Custom"];
  
  const content_based_categories = [
    "Single Movie",
    "Multiple Movies",
    "Custom",
  ];
  const collaborative_categories = ["Need to login for this feature"];

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const isLoggedIn = !!localStorage.getItem("authToken");

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      try {
        const { data } = await axios.get(`/api/autocomplete/?q=${query}`);
        setSuggestions(data);
      } catch (err) {
        console.error("Suggestion fetch failed:", err);
      }
    };

    const timer = setTimeout(fetchSuggestions, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = (title) => {
    navigate(`/movie/${encodeURIComponent(title)}`);
    setQuery("");
    setSuggestions([]);
  };

  return (
    <div className="background">
      <div className="pannel">
        <div className="header-row">
          <div className="header-left" />

          <div className="title-area">
            <h1>RecoMovie</h1>
            <h2>-- Homepage --</h2>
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
            <button className="icon-button" onClick={() => navigate("/menu")}>
              <img
                src="../assets/menu.png"
                alt="Menu Icon"
                className="menu-icon"
              />
            </button>
          </div>
        </div>
        <div className="demographic-area">
          <h1>Demographic Filtering</h1>
          <h2>-- Your critically acclaimed and best rated --</h2>
          <div className="button-grid">
            {demographic_categories.map((cat) => (
              <button
                key={cat}
                onClick={() => navigate(`/quick-recommend/${cat}`)}
              >
                {cat.replace("-", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="content-based-area">
          <h1>Content-Based Filtering</h1>
          <h2>-- Find something similar to what you already like --</h2>
          <div className="button-grid">
            {content_based_categories.map((cat) => (
              <button key={cat} onClick={() => navigate(`/recommend/search`)}>
                {cat.replace("-", " ")}
              </button>
            ))}
          </div>
        </div>

        <section className="movie-search-area">
          <h1>Movie Search</h1>
          <h2>-- Discover more about films you love --</h2>
          <SearchBar
            query={query}
            setQuery={setQuery}
            onSearch={handleSearch}
            suggestions={suggestions}
          />
        </section>

        <div
          className="collaborative-area"
          style={isLoggedIn ? { pointerEvents: "auto", opacity: 1 } : {}}
        >
          <h1>Collaborative Filtering</h1>
          <h2>-- Find other films in common with your taste --</h2>
          <div className="button-grid">
            {isLoggedIn ? (
              <button
                onClick={() => navigate("/recommend/collaborative")}
              >
                Start Exploring
              </button>
            ) : (
              <button disabled>You need to log in to use this feature</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickRecommendPage;
