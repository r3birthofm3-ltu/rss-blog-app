"use client";
import React, { useEffect, useState } from "react";

// Define the type for a single Wikipedia page
interface WikiPage {
  pageid: number;
  ns: number;
  title: string;
  index: number;
}

// Define the type for the Wikipedia API response
interface WikiResponse {
  batchcomplete?: string;
  continue?: any;
  query?: {
    pages?: {
      [key: string]: WikiPage;
    };
  };
}

const WikiComponent = () => {
  // 1. Manage search input and the triggered search term separately
  const [inputValue, setInputValue] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("La Trobe"); // Default initial search

  const [pages, setPages] = useState<WikiPage[]>([]);
  const [error, setError] = useState<string | null>(null);

  // 2. Updated function to accept a dynamic search term
  const fetchWikipediaData = async (queryPhrase: string) => {
    if (!queryPhrase.trim()) return;

    // Safely encode special characters and spaces
    const encodedPhrase = encodeURIComponent(queryPhrase);
    const url = `https://en.wikipedia.org/w/api.php?action=query&origin=*&format=json&generator=search&gsrnamespace=0&gsrlimit=5&gsrsearch=${encodedPhrase}`;

    try {
      setError(null);
      const response = await fetch(url);
      if (!response.ok) throw new Error("Network response was not ok");

      const data: WikiResponse = await response.json();

      // Wikipedia api drops the 'query' field entirely if there are 0 matches
      if (data.query && data.query.pages) {
        const pagesArray = Object.values(data.query.pages);
        setPages(pagesArray);
      } else {
        setPages([]);
      }
    } catch (err: any) {
      setError(err.message);
      console.error("Fetch error:", err);
    }
  };

  // 3. Re-fetch data whenever searchTerm changes
  useEffect(() => {
    fetchWikipediaData(searchTerm);
  }, [searchTerm]);

  // 4. Handle the form submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchTerm(inputValue);
  };

  return (
    <div>
      {/* 5. Search Bar Interface */}
      <form onSubmit={handleSearchSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Search Wikipedia..."
          style={{
            padding: "8px",
            marginRight: "8px",
            backgroundColor: "#e0e0e0", // Sets background color to grey
            border: "1px solid #333", // Clear structural outline/border
            outline: "none", // Prevents the default browser focus ring from overlapping your border
          }}
        />
        <button type="submit" style={{ padding: "8px 16px" }}>
          Search
        </button>
      </form>

      <h3>Wikipedia Search Results for "{searchTerm}"</h3>

      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      <ul style={{ color: "blue" }}>
        {pages.map((page) => (
          <li key={page.pageid}>
            <a
              href={`https://en.wikipedia.org/?curid=${page.pageid}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "blue", textDecoration: "underline" }}
            >
              {page.title}
            </a>
          </li>
        ))}
        {pages.length === 0 && !error && (
          <li style={{ color: "gray", listStyleType: "none" }}>
            No results found.
          </li>
        )}
      </ul>
    </div>
  );
};

export default WikiComponent;
