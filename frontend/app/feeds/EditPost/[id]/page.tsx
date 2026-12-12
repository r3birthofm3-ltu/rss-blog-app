"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PostForm from "../../../components/PostForm";
import { postsApi, PostInput, Post, ApiError } from "../../../lib/api-client";

export default function EditPost() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    postsApi
      .get(id)
      .then(({ post }) => setPost(post))
      .catch((e) =>
        setLoadError(e instanceof ApiError ? e.message : "Failed to load post"),
      )
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdate = async (input: PostInput) => {
    await postsApi.update(id, input);
    router.push("/feeds");
    router.refresh();
  };

  if (loading) return <p className="container mt-5">Loading...</p>;
  if (loadError)
    return (
      <div className="container mt-5 alert alert-danger" role="alert">
        {loadError}
      </div>
    );
  if (!post) return null;

  return (
    <PostForm
      initial={{ ...post, imageUrl: post.imageUrl ?? undefined }}
      submitLabel="Save Changes"
      submittingLabel="Saving..."
      onSubmit={handleUpdate}
      onCancel={() => router.push("/feeds")}
    />
  );
}
