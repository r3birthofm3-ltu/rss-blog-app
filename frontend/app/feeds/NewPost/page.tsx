"use client";
import { useRouter } from "next/navigation";
import PostForm from "../../components/PostForm";
import { postsApi, PostInput } from "../../lib/api-client";

export default function NewPost() {
  const router = useRouter();

  const handleCreate = async (input: PostInput) => {
    await postsApi.create(input);
    router.push("/feeds");
    router.refresh();
  };

  return (
    <PostForm
      submitLabel="Publish Post"
      submittingLabel="Posting..."
      onSubmit={handleCreate}
      autoSlug
    />
  );
}
