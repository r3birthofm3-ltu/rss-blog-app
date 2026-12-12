"use client";
import React, { useEffect, useState, useRef } from "react";

type Health = {
  status: string;
  uptime: number;
  timestamp: string;
};

type Stats = {
  userCount: number;
  postCount: number;
};

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${h}h ${m}m ${s}s`;
}

export default function Dashboard() {
  const [health, setHealth] = useState<Health | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [requestCount, setRequestCount] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

  useEffect(() => {
    const poll = async () => {
      try {
        const [healthRes, statsRes, countRes] = await Promise.all([
          fetch(`${apiUrl}/api/health`),
          fetch(`${apiUrl}/api/stats`),
          fetch(`${apiUrl}/api/count`),
        ]);

        if (!healthRes.ok) throw new Error("Health check failed");

        const healthData = await healthRes.json();
        const statsData = await statsRes.json();
        const countData = await countRes.json();

        setHealth(healthData);
        setStats(statsData);
        setRequestCount(countData.requestCount);
        setHistory((prev) => [...prev.slice(-19), countData.requestCount]);
        setError(null);
      } catch (err) {
        console.error("Dashboard poll failed:", err);
        setError("Unable to reach server");
        setHealth(null);
      }
    };

    poll();
    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, [apiUrl]);

  // Build a simple SVG sparkline from the history array
  const sparklinePoints = () => {
    if (history.length < 2) return "";
    const max = Math.max(...history);
    const min = Math.min(...history);
    const range = max - min || 1;
    const width = 300;
    const height = 60;
    const step = width / (history.length - 1);

    return history
      .map((val, i) => {
        const x = i * step;
        const y = height - ((val - min) / range) * height;
        return `${x},${y}`;
      })
      .join(" ");
  };

  return (
    <div className="container py-4">
      <h2 className="mb-4">Server Monitor</h2>

      <div className="d-flex align-items-center mb-4">
        <span className="fs-4 me-2">
          Connected: {health?.status === "ok" ? "✅" : "❎"}
        </span>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="row g-3">
        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <h6 className="text-muted">Status</h6>
              <h3
                className={
                  health?.status === "ok" ? "text-success" : "text-danger"
                }
              >
                {health
                  ? health.status === "ok"
                    ? "● Online"
                    : "● Down"
                  : "…"}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <h6 className="text-muted">Uptime</h6>
              <h4>{health ? formatUptime(health.uptime) : "…"}</h4>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <h6 className="text-muted">Registered Users</h6>
              <h3>{stats?.userCount ?? "…"}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card h-100 shadow-sm">
            <div className="card-body text-center">
              <h6 className="text-muted">Total Posts</h6>
              <h3>{stats?.postCount ?? "…"}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-4 shadow-sm">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="text-muted m-0">count requests (last 20 polls)</h6>
            <strong>{requestCount ?? "…"}</strong>
          </div>
          <svg viewBox="0 0 300 60" width="100%" height="60">
            <polyline
              points={sparklinePoints()}
              fill="none"
              stroke="#0d6efd"
              strokeWidth="2"
            />
          </svg>
        </div>
      </div>

      <p className="text-muted small mt-3">
        Auto-refreshes every 5 seconds. Last checked:{" "}
        {health ? new Date(health.timestamp).toLocaleTimeString() : "—"}
      </p>
    </div>
  );
}
