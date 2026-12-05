import React, { useMemo } from "react";
import "./style.css";

const SearchBar = ({ query, setQuery, onSearch, suggestions }) => {
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      const match = suggestions.find((movie) =>
        movie.title.toLowerCase() === query.trim().toLowerCase()
      );
      if (match) {
        onSearch(match.movie_id);
      } else {
        console.warn(`No exact match found for "${query}"`);
      }
    }
  };

  const filteredSuggestions = useMemo(() => {
    return suggestions.filter((movie) =>
      movie.title.toLowerCase().includes(query.toLowerCase())
    );
  }, [query, suggestions]);

  return (
    <div className="search-bar-area">
      <input
        className="search-bar"
        type="text"
        placeholder="Start typing a movie title..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      {query && filteredSuggestions.length > 0 && (
        <ul className="autocomplete-list">
          {filteredSuggestions.map((movie) => {
            const startIndex = movie.title
              .toLowerCase()
              .indexOf(query.toLowerCase());
            const before = movie.title.slice(0, startIndex);
            const match = movie.title.slice(
              startIndex,
              startIndex + query.length
            );
            const after = movie.title.slice(startIndex + query.length);

            return (
              <li
                key={movie.movie_id}
                className="autocomplete-item"
                onClick={() => onSearch(movie.movie_id)}
              >
                {before}
                <strong>{match}</strong>
                {after}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default SearchBar;