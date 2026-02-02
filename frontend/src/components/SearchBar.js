import React from 'react';
import './SearchBar.css';

function SearchBar({ value, onChange, placeholder = "Search..." }) {
  return (
    <div className="search-bar-container">
      <div className="search-icon">🔍</div>
      <input
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button className="search-clear" onClick={() => onChange('')}>
          ×
        </button>
      )}
    </div>
  );
}

export default SearchBar;
