import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./style.css";

const CollaborativeBasedSearchBar = ({ query, setQuery, onSearch, suggestions }) => {
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      const match = suggestions.find(
        (movie) => movie.title.toLowerCase() === query.toLowerCase()
      );
      if (match) {
        onSearch(match.title);
      } else {
        console.warn("No exact title match found.");
      }
    }
  };

  return (
    <div className="search-bar-area">
      <input
        className="search-bar"
        type="text"
        placeholder="Enter title here..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      {suggestions.length > 0 && (
        <ul className="autocomplete-list">
          {suggestions.map((movie, index) => (
            <li
              key={index}
              className="autocomplete-item"
              onClick={() => onSearch(movie.title)}
            >
              {movie.title}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const CollaborativeBasedSearchPage = () => {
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
        console.error("Suggestion fetch failed");
      }
    };

    const timer = setTimeout(fetchSuggestions, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = (title) => {
    navigate(`/recommend/collaborative/${encodeURIComponent(title)}`);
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
            <h2>-- Collaborative-Based Search --</h2>
          </div>
          <div className="top-right-buttons">
            <button className="icon-button" onClick={() => navigate("/account")}>
              <img src="/assets/user.png" alt="User Icon" className="user-icon" />
            </button>
            <button className="icon-button" onClick={() => navigate("/menu")}>
              <img src="/assets/menu.png" alt="Menu Icon" className="menu-icon" />
            </button>
          </div>
        </header>

        <section className="movie-search-area">
          <h2>Enter the title of the movie you want to compare with other users</h2>
          <CollaborativeBasedSearchBar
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

export default CollaborativeBasedSearchPage;
