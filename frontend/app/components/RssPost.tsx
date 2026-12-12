"use client";
import React, { useEffect, useState } from "react";
import { feedsApi, authApi, Feed, ApiError } from "../lib/api-client";
import { useAuth } from "../context/AuthContext";

type RssPost = {
  title: string;
  link: string;
  pubDate?: string;
};

function StatusDot({ status }: { status: Feed["status"] }) {
  const color =
    status === "UP" ? "success" : status === "DOWN" ? "danger" : "secondary";
  return (
    <span
      className={`badge bg-${color} ms-2`}
      style={{ fontSize: "0.6rem" }}
      title={status}
    >
      {status}
    </span>
  );
}

export default function Rss() {
  const { user } = useAuth();
  const [feeds, setFeeds] = useState<Feed[]>([]);
  const [feedsLoading, setFeedsLoading] = useState(true);
  const [feedsError, setFeedsError] = useState<string | null>(null);
  const [selectedFeed, setSelectedFeed] = useState<string>("");

  const [rssPosts, setRssPosts] = useState<RssPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newFeedUrl, setNewFeedUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  const loadFeeds = async () => {
    setFeedsLoading(true);
    try {
      const { feeds } = await feedsApi.list();
      setFeeds(feeds);
      setFeedsError(null);

      if (!selectedFeed && feeds.length > 0) {
        const preferred = user?.lastViewedFeedId
          ? feeds.find((f) => f.id === user.lastViewedFeedId)
          : null;
        setSelectedFeed((preferred ?? feeds[0]).url);
      }
    } catch (e) {
      setFeedsError(e instanceof ApiError ? e.message : "Failed to load feeds");
    } finally {
      setFeedsLoading(false);
    }
  };

  useEffect(() => {
    loadFeeds();
  }, [user]); // re-run once `user` resolves, so lastViewedFeedId is available

  const handleFeedChange = async (url: string) => {
    setSelectedFeed(url);
    if (user) {
      const feed = feeds.find((f) => f.url === url);
      if (feed) {
        authApi
          .saveLastViewedFeed(feed.id)
          .catch((e) => console.error("Failed to save feed preference:", e));
      }
    }
  };

  useEffect(() => {
    if (!selectedFeed) return;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
    setLoading(true);
    setError(null);

    fetch(`${apiUrl}/api/rss?url=${encodeURIComponent(selectedFeed)}`, {
      credentials: "include", // sends/receives the anonymous client_id cookie
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch RSS feed");
        return res.json();
      })
      .then((data) => setRssPosts(data))
      .catch((err) => {
        //console.error("RSS fetch failed:", err);
        setError("Failed to load RSS feed — the source may be down.");
      })
      .finally(() => setLoading(false));
  }, [selectedFeed]);

  // Helper function to check for HTML
  const containsHtml = (url: string): boolean => {
    // Check for common HTML tags
    const htmlPattern = /<[^>]*>/;

    // Check for HTML entities
    const htmlEntityPattern = /&[a-zA-Z]+;|&#[0-9]+;/;

    // Check for common HTML attributes or patterns
    const suspiciousPatterns = [
      /script/i,
      /onclick/i,
      /onerror/i,
      /javascript:/i,
      /data:/i,
      /vbscript:/i,
    ];

    // Check if any HTML tag exists
    if (htmlPattern.test(url)) {
      return true;
    }

    // Check for HTML entities
    if (htmlEntityPattern.test(url)) {
      return true;
    }

    // Check for suspicious patterns
    for (const pattern of suspiciousPatterns) {
      if (pattern.test(url)) {
        return true;
      }
    }

    return false;
  };

  const handleAddFeed = async () => {
    // Trim the URL first
    const trimmedUrl = newFeedUrl.trim();

    // Check if URL is empty FIRST
    if (!trimmedUrl) {
      setAddError("Please enter a feed URL");
      return;
    }

    // Check if URL contains HTML (after empty check)
    if (containsHtml(trimmedUrl)) {
      setAddError("Feed URL cannot contain HTML");
      return;
    }

    setAdding(true);
    setAddError("");

    try {
      const { feed } = await feedsApi.add({ url: trimmedUrl });
      setNewFeedUrl("");
      await loadFeeds();
      setSelectedFeed(feed.url);
    } catch (e) {
      setAddError(e instanceof ApiError ? e.message : "Failed to add feed");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="rss-container">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="m-0">RSS Feed</h2>
        {feedsLoading ? (
          <span className="text-muted">Loading feeds...</span>
        ) : (
          <select
            className="form-select w-auto"
            value={selectedFeed}
            onChange={(e) => handleFeedChange(e.target.value)}
          >
            {feeds.map((feed) => (
              <option key={feed.id} value={feed.url}>
                {feed.title || feed.url} {feed.status === "DOWN" ? "⚠️" : ""}
              </option>
            ))}
          </select>
        )}
      </div>

      {feedsError && <p className="text-danger">{feedsError}</p>}

      {selectedFeed && !feedsLoading && (
        <div className="mb-3">
          {(() => {
            const current = feeds.find((f) => f.url === selectedFeed);
            return current ? (
              <span className="text-muted small">
                Status: <StatusDot status={current.status} />
                {current.lastCheckedAt && (
                  <span className="ms-2">
                    Last checked:{" "}
                    {new Date(current.lastCheckedAt).toLocaleTimeString()}
                  </span>
                )}
              </span>
            ) : null;
          })()}
        </div>
      )}

      {user && (
        <div className="card mb-4 p-3">
          <label className="form-label small text-muted mb-2">
            Add a custom feed
          </label>
          {addError && <p className="text-danger small mb-2">{addError}</p>}
          <div className="d-flex gap-2">
            <input
              type="text"
              className="form-control"
              placeholder="https://example.com/feed.xml"
              value={newFeedUrl}
              onChange={(e) => setNewFeedUrl(e.target.value)}
            />
            <button
              className="btn btn-outline-primary"
              onClick={handleAddFeed}
              disabled={adding}
            >
              {adding ? "Adding..." : "Add"}
            </button>
          </div>
        </div>
      )}

      {loading && <p>Loading RSS feed...</p>}
      {error && <p className="text-danger">{error}</p>}
      {!loading && !error && rssPosts.length === 0 ? (
        <p>No RSS posts available.</p>
      ) : (
        <ul className="list-unstyled">
          {rssPosts.map((post, index) => (
            <li key={index} className="mb-2">
              <a href={post.link} target="_blank" rel="noopener noreferrer">
                {post.title}
              </a>
              {post.pubDate && (
                <small className="text-muted d-block">
                  {new Date(post.pubDate).toLocaleDateString()}
                </small>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
