import React from "react";
import "./style.css";

const CircularRating = ({ percentage, voteCount, size = "normal"}) => {
  const rounded = Math.round(percentage);
  
  const displayVotes = voteCount > 0 ? `by ${voteCount.toLocaleString()} users` : "No ratings yet";

  return (
    <div className={`rating-container ${size}`} style={{ "--rating-fill": `${rounded}` }}>
      <div className="rating-ring">
        <div className="rating-content">
          <span className="rating-score">{rounded}%</span>
        </div>
      </div>
      <p className="rating-votes">{displayVotes}</p>
    </div>
  );
};

export default CircularRating;