"use client";
import FeedCard from "./FeedCard";
import { useBlogs } from "../hooks/useBlogs";

export default function HomeFeeds() {
  const { blogs, deleteBlog } = useBlogs();

  if (blogs.length === 0) {
    return <p className="text-muted">No blog posts yet.</p>;
  }

  return (
    <>
      {blogs.map((blog) => (
        <FeedCard
          key={blog.id}
          title={blog.title}
          preview={blog.description.substring(0, 100) + "..."}
          source={blog.author}
        />
      ))}
    </>
  );
}
