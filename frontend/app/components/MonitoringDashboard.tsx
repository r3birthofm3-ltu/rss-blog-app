"use client";

import { useEffect, useState } from "react";

import {
  dashboardApi,
  feedsApi,
  DashboardSummary,
  ApiError,
} from "../lib/api-client";
import { useAuth } from "../context/AuthContext";

function StatusBadge({ status }: { status: "UP" | "DOWN" | "UNKNOWN" }) {
  const variant =
    status === "UP" ? "success" : status === "DOWN" ? "danger" : "secondary";
  return <span className={`badge bg-${variant}`}>{status}</span>;
}

export default function MonitoringDashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState("");
  const [newFeedUrl, setNewFeedUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  const [deleteFeedUrl, setDeleteFeedUrl] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const { user } = useAuth();

  const load = async () => {
    try {
      const data = await dashboardApi.summary();
      setSummary(data);
      setError("");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load dashboard");
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAddFeed = async () => {
    if (!newFeedUrl.trim()) return;
    setAdding(true);
    setAddError("");
    try {
      await feedsApi.add({ url: newFeedUrl.trim() });
      setNewFeedUrl("");
      await load();
    } catch (e) {
      setAddError(e instanceof ApiError ? e.message : "Failed to add feed");
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteFeed = async () => {
    if (!deleteFeedUrl) return;
    if (!confirm(`Are you sure you want to delete this feed?`)) {
      return;
    }
    setDeleting(true);
    setDeleteError("");
    try {
      await feedsApi.delete({ url: deleteFeedUrl });
      setDeleteFeedUrl("");
      await load();
    } catch (e) {
      setDeleteError(
        e instanceof ApiError ? e.message : "Failed to delete feed",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }

  if (!summary) return <p>Loading dashboard...</p>;

  return (
    <div>
      <h3 className="mb-3">RSS &amp; Feed Monitoring</h3>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <h6 className="text-muted">Total Requests</h6>
              <h3>{summary.totalRequests}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <h6 className="text-muted">RSS Requests</h6>
              <h3>{summary.totalFeedRequests}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <h6 className="text-muted">Unique Clients</h6>
              <h3>{summary.uniqueClientCount}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <h6 className="text-muted">Tracked Feeds</h6>
              <h3>{summary.feedCount}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <h6 className="text-muted mb-3">Feed Status Summary</h6>
          <div className="d-flex gap-3">
            <span className="badge bg-success">
              Up: {summary.feedStatusSummary.up}
            </span>
            <span className="badge bg-danger">
              Down: {summary.feedStatusSummary.down}
            </span>
            <span className="badge bg-secondary">
              Unknown: {summary.feedStatusSummary.unknown}
            </span>
          </div>
        </div>
      </div>

      {user?.role === "ADMIN" && (
        <>
          <div className="card mb-4 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted mb-3">Add Feed</h6>
              {addError && (
                <div className="alert alert-danger py-2" role="alert">
                  {addError}
                </div>
              )}
              <div className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="https://example.com/feed.xml"
                  value={newFeedUrl}
                  onChange={(e) => setNewFeedUrl(e.target.value)}
                />
                <button
                  className="btn btn-primary"
                  onClick={handleAddFeed}
                  disabled={adding}
                >
                  {adding ? "Adding..." : " ADD "}
                </button>
              </div>
            </div>
          </div>

          <div className="card mb-4 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted mb-3">Delete Feed</h6>
              {deleteError && (
                <div className="alert alert-danger py-2" role="alert">
                  {deleteError}
                </div>
              )}
              <div className="d-flex gap-2">
                <select
                  className="form-select"
                  value={deleteFeedUrl}
                  onChange={(e) => setDeleteFeedUrl(e.target.value)}
                >
                  <option value="">Select a feed to delete</option>
                  {summary?.feeds.map((f) => (
                    <option key={f.id} value={f.url}>
                      {f.title || f.url}
                    </option>
                  ))}
                </select>
                <button
                  className="btn btn-secondary"
                  onClick={handleDeleteFeed}
                  disabled={!deleteFeedUrl || deleting}
                >
                  {deleting ? "Deleting..." : " DELETE "}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <div className="card mb-4 shadow-sm">
        <div className="card-body">
          <h6 className="text-muted mb-3">Feeds</h6>
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Feed</th>
                <th>Status</th>
                <th>Last Checked</th>
                <th>Requests</th>
              </tr>
            </thead>
            <tbody>
              {summary.feeds.map((f) => {
                const reqCount =
                  summary.requestsPerFeed.find((r) => r.feed?.id === f.id)
                    ?.count ?? 0;
                return (
                  <tr key={f.id}>
                    <td>
                      {f.title || f.url}
                      {f.lastError && (
                        <div className="text-danger small">{f.lastError}</div>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={f.status} />
                    </td>
                    <td>
                      {f.lastCheckedAt
                        ? new Date(f.lastCheckedAt).toLocaleTimeString()
                        : "—"}
                    </td>
                    <td>{reqCount}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <h6 className="text-muted mb-3">Top Clients by Request Count</h6>
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Client ID</th>
                <th>Requests</th>
              </tr>
            </thead>
            <tbody>
              {summary.requestsPerClient.map((c) => (
                <tr key={c.clientId}>
                  <td>
                    <code className="small">{c.clientId.slice(0, 8)}...</code>
                  </td>
                  <td>{c.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
