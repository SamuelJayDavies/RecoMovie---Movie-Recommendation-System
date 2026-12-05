import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./style.css";

import SearchBar from "./SearchBar";

const CATEGORY_LIST = [
  "Top Rated",
  "Most Popular",
  "Marvel",
  "Disney",
  "Star Wars",
  "Pixar",
  "Harry Potter",
  "dc",
  "james-bond"
];

const generateSlug = (category) => category.toLowerCase().replace(/ /g, "-");

const CategoryButton = ({ label, onClick }) => (
  <button
    className={`category-button ${generateSlug(label)}`}
    onClick={() => onClick(label)}
  >
    <span className="category-label">{label}</span>
  </button>
);

const FeaturedDemographicPage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);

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
        console.error("Suggestion failed");
      }
    };

    const timer = setTimeout(fetchSuggestions, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleCategoryClick = async (category) => {
    const slug = generateSlug(category);
    navigate(`/featured/${slug}`);
  
    try {
      const { data } = await axios.get(`/api/featured/${slug}/`);
      console.log(data.movies); 
    } catch (error) {
      console.error("Failed to load category");
    }
  };

  const handleSearch = (title) => {
    navigate(`/movie/${encodeURIComponent(title)}`);
    setQuery("");
    setSuggestions([]);
  };

  return (
    <div className="background">
      <div className="pannel">
        <header className="header-row">
          <div className="header-left" />
          <div className="title-area">
            <h1>RecoMovie</h1>
            <h2>-- Demographic Filtering - Featured --</h2>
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
        </header>

        <section className="featured-demographic-panel">
          <h1>Featured Picks</h1>
          <div className="button-grid-demographic">
            {CATEGORY_LIST.map((category) => (
              <CategoryButton
                key={category}
                label={category}
                onClick={handleCategoryClick}
              />
            ))}
          </div>
        </section>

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
      </div>
    </div>
  );
};

export default FeaturedDemographicPage;
