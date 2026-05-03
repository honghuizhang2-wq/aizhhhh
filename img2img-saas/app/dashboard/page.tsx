"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface Generation {
  id: string;
  inputUrl: string;
  outputUrl: string | null;
  status: string;
  model: string;
  prompt: string | null;
  cost: number;
  createdAt: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      window.location.href = "/login";
      return;
    }

    setUser(session.user);

    const headers = { Authorization: `Bearer ${session.access_token}` };

    const [creditsRes, historyRes] = await Promise.all([
      fetch("/api/generate?action=credits", { headers }),
      fetch("/api/generate?action=history", { headers }),
    ]);

    if (creditsRes.ok) {
      const data = await creditsRes.json();
      setCredits(data.credits);
    }

    if (historyRes.ok) {
      const data = await historyRes.json();
      setGenerations(data.generations);
    }

    setLoading(false);
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-dark-200">{user?.email}</p>
        </div>
        <button onClick={handleLogout} className="btn-ghost text-sm">
          Sign Out
        </button>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-dark-200">Credits</p>
          <p className="mt-1 text-3xl font-bold text-primary-400">
            {credits ?? 0}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">Total Generated</p>
          <p className="mt-1 text-3xl font-bold">{generations.length}</p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">Credits Used</p>
          <p className="mt-1 text-3xl font-bold">
            {generations.reduce((sum, g) => sum + g.cost, 0)}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 flex gap-4">
        <a href="/studio" className="btn-primary">
          New Generation
        </a>
        <a href="/pricing" className="btn-secondary">
          Buy Credits
        </a>
      </div>

      {/* History */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Generation History</h2>

        {generations.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-dark-200">
              No generations yet.{" "}
              <a href="/studio" className="text-primary-400 hover:underline">
                Create your first one!
              </a>
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {generations.map((gen) => (
              <div key={gen.id} className="card group overflow-hidden !p-0">
                <div className="relative aspect-square">
                  {gen.outputUrl ? (
                    <img
                      src={gen.outputUrl}
                      alt="Generated"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-dark-700">
                      <span className="text-sm text-dark-300">
                        {gen.status === "failed" ? "Failed" : "Processing..."}
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-dark-100">
                        {gen.model}
                      </span>
                      <span className="text-xs text-dark-100">
                        {gen.cost} credits
                      </span>
                    </div>
                    {gen.prompt && (
                      <p className="mt-1 truncate text-xs text-dark-200">
                        {gen.prompt}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
