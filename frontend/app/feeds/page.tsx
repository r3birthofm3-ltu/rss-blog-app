"use client";

import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Link from "next/link";
import { useBlogs } from "../hooks/useBlogs";
import { useAuth } from "../context/AuthContext";

const BlogList = () => {
  const { user } = useAuth();
  const { blogs, loading, error, deleteBlog } = useBlogs();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredData = searchQuery.trim()
    ? blogs.filter((item) =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : blogs;

  return (
    <div>
      <div className="container bg-light" style={{ marginTop: "5rem" }}>
        <input
          type="text"
          className="form-control search-theme mb-3"
          placeholder="Search Blog"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {loading && <p>Loading posts...</p>}

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && filteredData.length === 0 && (
          <p className="text-muted">No posts found.</p>
        )}

        <div className="row">
          {filteredData.map((item) => {
            return (
              <div key={item.id} className="col-md-4">
                <div className="card mb-4 shadow-sm">
                  <img
                    src={item.imageUrl}
                    className="card-img-top"
                    alt="Blog"
                  />
                  <div className="card-body">
                    <h5 className="card-title">{item.title}</h5>
                    <p className="card-text">
                      {expandedId === item.id
                        ? item.description
                        : `${item.description.substring(0, 50)}...`}
                    </p>
                    <div className="d-flex justify-content-between align-items-center row">
                      <div>
                        <p className="m-0 small col">Posted by {item.author}</p>
                        <small className="text-muted">
                          {new Date(item.date).toLocaleDateString()}
                        </small>
                      </div>
                    </div>
                    <Link
                      href={`/blog/${item.slug}`}
                      className="btn btn-primary"
                    >
                      Read more
                    </Link>
                    {(user?.id === item.authorId || user?.role === "ADMIN") && (
                      <>
                        <Link
                          href={`/feeds/EditPost/${item.id}`}
                          className="btn btn-secondary ms-2"
                        >
                          Edit
                        </Link>
                        <button
                          className="btn btn-danger ms-2"
                          onClick={() => deleteBlog(item.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BlogList;
