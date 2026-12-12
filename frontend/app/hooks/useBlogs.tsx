"use client";
import { useState, useEffect, useCallback } from "react";
import { postsApi, Post, PostInput, ApiError } from "../lib/api-client";

export type Blog = {
  id: number;
  title: string;
  slug: string;
  description: string;
  content: string;
  author: string;
  date: string;
  imageUrl: string;
  published: boolean;
  authorId: number;
};

function toBlog(p: Post): Blog {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    description: p.description,
    content: p.content,
    author: p.author?.username ?? "Unknown",
    date: p.createdAt,
    imageUrl: p.imageUrl ?? "",
    published: p.published,
    authorId: p.authorId,
  };
}

export function useBlogs() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { posts } = await postsApi.list();
      setBlogs(posts.map(toBlog));
    } catch (e) {
      console.error("Failed to load posts", e);
      setError("Failed to load posts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const deleteBlog = useCallback(async (id: number) => {
    try {
      await postsApi.remove(id);
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } catch (e) {
      const message =
        e instanceof ApiError ? e.message : "Failed to delete post";
      console.error("Failed to delete post", e);
      setError(message);
    }
  }, []);

  const updateBlog = useCallback(
    async (id: number, input: Partial<PostInput>) => {
      const { post } = await postsApi.update(id, input);
      setBlogs((prev) => prev.map((b) => (b.id === id ? toBlog(post) : b)));
      return post;
    },
    [],
  );

  return { blogs, loading, error, deleteBlog, updateBlog, refetch: fetchBlogs };
}
