"use client";
import { useEffect, useState } from "react";
import { adminApi, AdminUser, ApiError } from "../lib/api-client";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { users } = await adminApi.listUsers();
      setUsers(users);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && currentUser) loadUsers();
  }, [authLoading, currentUser]);

  const toggleRole = async (u: AdminUser) => {
    const newRole = u.role === "ADMIN" ? "USER" : "ADMIN";
    try {
      await adminApi.updateUserRole(u.id, newRole);
      setUsers((prev) =>
        prev.map((x) => (x.id === u.id ? { ...x, role: newRole } : x)),
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to update role");
    }
  };

  if (authLoading) return <p className="container mt-5">Loading...</p>;

  if (!currentUser || currentUser.role !== "ADMIN") {
    return (
      <div className="container mt-5 alert alert-danger" role="alert">
        You do not have access to this page.
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: "5rem" }}>
      <h2 className="mb-4">Admin Dashboard</h2>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Posts</th>
              <th>Joined</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>
                  <span
                    className={`badge ${u.role === "ADMIN" ? "bg-danger" : "bg-secondary"}`}
                  >
                    {u.role}
                  </span>
                </td>
                <td>{u._count.posts}</td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td>
                  {u.id === currentUser.id ? (
                    <span className="text-muted small">You</span>
                  ) : (
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => toggleRole(u)}
                    >
                      Make {u.role === "ADMIN" ? "User" : "Admin"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
