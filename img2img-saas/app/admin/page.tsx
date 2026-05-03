"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        window.location.href = "/login";
        return;
      }

      const headers = { Authorization: `Bearer ${session.access_token}` };

      const [statsRes, usersRes] = await Promise.all([
        fetch("/api/admin?action=stats", { headers }),
        fetch("/api/admin?action=users", { headers }),
      ]);

      if (statsRes.status === 403 || usersRes.status === 403) {
        setError("You don't have admin access");
        setLoading(false);
        return;
      }

      if (statsRes.ok) setStats(await statsRes.json());
      if (usersRes.ok) {
        const data = await usersRes.json();
        setUsers(data.users);
      }
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="card max-w-md text-center">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-bold">Admin Dashboard</h1>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <div className="card">
          <p className="text-sm text-dark-200">Total Users</p>
          <p className="mt-1 text-3xl font-bold">{stats?.totalUsers || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">Generations</p>
          <p className="mt-1 text-3xl font-bold">
            {stats?.totalGenerations || 0}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">Revenue</p>
          <p className="mt-1 text-3xl font-bold text-green-400">
            ${stats?.totalRevenue?.toFixed(2) || "0.00"}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">Avg Revenue/User</p>
          <p className="mt-1 text-3xl font-bold">
            $
            {stats?.totalUsers
              ? (stats.totalRevenue / stats.totalUsers).toFixed(2)
              : "0.00"}
          </p>
        </div>
      </div>

      {/* Users Table */}
      <div className="card overflow-hidden !p-0">
        <div className="border-b border-dark-400 px-6 py-4">
          <h2 className="font-semibold">Users</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-400 text-left text-dark-200">
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Credits</th>
                <th className="px-6 py-3 font-medium">Generations</th>
                <th className="px-6 py-3 font-medium">Orders</th>
                <th className="px-6 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-dark-400/50 transition-colors hover:bg-dark-700"
                >
                  <td className="px-6 py-3">{user.email}</td>
                  <td className="px-6 py-3 font-mono">{user.credits}</td>
                  <td className="px-6 py-3">{user._count.generations}</td>
                  <td className="px-6 py-3">{user._count.orders}</td>
                  <td className="px-6 py-3 text-dark-200">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
