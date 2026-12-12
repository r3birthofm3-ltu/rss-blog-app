const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";

export type AdminUser = {
  id: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  _count: { posts: number };
};

export const adminApi = {
  listUsers: () => request<{ users: AdminUser[] }>("/api/admin/users"),
  updateUserRole: (id: number, role: "ADMIN" | "USER") =>
    request<{ user: AdminUser }>(`/api/admin/users/${id}`, {
      method: "PUT",
      body: JSON.stringify({ role }),
    }),
};

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string[]>;
  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(
      data.message || "Request failed",
      res.status,
      data.errors,
    );
  }

  return data as T;
}

// ---- Auth ----
export type User = {
  id: number;
  username: string;
  email: string;
  role: string;
  lastViewedFeedId?: number | null;
};

export const authApi = {
  me: () => request<{ user: User }>("/api/auth/me"),
  login: (payload: { email?: string; username?: string; password: string }) =>
    request<{ message: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload: { username: string; email: string; password: string }) =>
    request<{ message: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () =>
    request<{ message: string }>("/api/auth/logout", { method: "POST" }),

  saveLastViewedFeed: (feedId: number) =>
    request<{ message: string }>("/api/auth/last-feed", {
      method: "PUT",
      body: JSON.stringify({ feedId }),
    }),
};

// ---- Posts ----
export type Post = {
  id: number;
  title: string;
  slug: string;
  description: string;
  content: string;
  imageUrl: string | null;
  published: boolean;
  authorId: number;
  createdAt: string;
  author?: { username: string };
};

export type PostInput = {
  title: string;
  slug: string;
  description: string;
  content: string;
  imageUrl?: string;
  published?: boolean;
};

export const postsApi = {
  list: () => request<{ posts: Post[] }>("/api/posts"),
  get: (id: number) => request<{ post: Post }>(`/api/posts/${id}`),
  create: (payload: PostInput) =>
    request<{ post: Post }>("/api/posts", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: Partial<PostInput>) =>
    request<{ post: Post }>(`/api/posts/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    request<{ message: string }>(`/api/posts/${id}`, { method: "DELETE" }),
};

// ---- Monitoring ----
export const monitoringApi = {
  health: () =>
    request<{ status: string; uptime: number; timestamp: string }>(
      "/api/health",
    ),
  stats: () => request<{ userCount: number; postCount: number }>("/api/stats"),
  count: () =>
    request<{ requestCount: number; requestCountLast24h: number }>(
      "/api/count",
    ),
};

export type Feed = {
  id: number;
  url: string;
  title: string | null;
  status: "UP" | "DOWN" | "UNKNOWN";
  lastCheckedAt: string | null;
  lastError: string | null;
};

export type DashboardSummary = {
  totalRequests: number;
  totalFeedRequests: number;
  uniqueClientCount: number;
  feedCount: number;
  feedStatusSummary: { up: number; down: number; unknown: number };
  requestsPerFeed: { feed?: Feed; count: number }[];
  requestsPerClient: { clientId: string; count: number }[];
  feeds: Feed[];
};

export const feedsApi = {
  list: () => request<{ feeds: Feed[] }>("/api/feeds"),
  add: (payload: { url: string; title?: string }) =>
    request<{ feed: Feed }>("/api/feeds", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  delete: (payload: { url: string }) =>
    request<{ message: string }>("/api/feeds", {
      method: "DELETE",
      body: JSON.stringify(payload),
    }),
};

export const dashboardApi = {
  summary: () => request<DashboardSummary>("/api/dashboard/summary"),
};
