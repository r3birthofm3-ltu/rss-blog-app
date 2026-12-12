"use client";
import React, { useState } from "react";
import { PostInput } from "../lib/api-client";
import { ApiError } from "../lib/api-client";

function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const PLACEHOLDER_IMAGE =
  "https://picsum.photos/id/870/200/300?grayscale&blur=2";

const IMAGE_OPTIONS = [
  "https://picsum.photos/200/300?random=1",
  "https://picsum.photos/200/300?random=2",
  "https://picsum.photos/200/300?random=3",
  "https://picsum.photos/200/300?random=4",
  "https://picsum.photos/200/300?random=5",
];

type PostFormProps = {
  initial?: Partial<PostInput>;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (input: PostInput) => Promise<void>;
  onCancel?: () => void;
  /** When true, slug auto-derives from title as the user types (Create mode). When false, slug is left as-is (Edit mode, to avoid breaking existing links). */
  autoSlug?: boolean;
};

export default function PostForm({
  initial,
  submitLabel,
  submittingLabel,
  onSubmit,
  onCancel,
  autoSlug = false,
}: PostFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [published, setPublished] = useState(initial?.published ?? true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (autoSlug) setSlug(slugify(value));
  };

  const handleSubmit = async () => {
    setError("");

    if (!title.trim() || !description.trim() || !content.trim()) {
      setError("Title, description, and content are required.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        title,
        slug: slug || slugify(title),
        description,
        content,
        imageUrl: imageUrl.trim() === "" ? PLACEHOLDER_IMAGE : imageUrl,
        published,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        const detail = err.fieldErrors
          ? Object.values(err.fieldErrors).flat().join(", ")
          : err.message;
        setError(detail);
      } else {
        setError("Something went wrong");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container bg-light" style={{ marginTop: "5rem" }}>
      <div className="row">
        <div className="col">
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <input
            type="text"
            className="form-control mb-2"
            placeholder="Title"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
          />
          <textarea
            className="form-control mb-2"
            placeholder="Description (short excerpt)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <textarea
            className="form-control mb-2"
            placeholder="Content (full post body)"
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <select
            className="form-control mb-2"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}>
            <option value="">Select an image</option>
            {IMAGE_OPTIONS.map((url, i) => (
              <option key={url} value={url}>
                Image-{i + 1}
              </option>
            ))}
          </select>

          <div className="form-check mb-2">
            <input
              type="checkbox"
              className="form-check-input"
              id="publishedCheck"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            <label className="form-check-label" htmlFor="publishedCheck">
              Publish immediately
            </label>
          </div>

          <button
            onClick={handleSubmit}
            className="btn btn-primary mb-2"
            disabled={submitting}>
            {submitting ? submittingLabel : submitLabel}
          </button>

          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary mb-2 ms-2"
              disabled={submitting}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
