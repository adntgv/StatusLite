"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [pageName, setPageName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageName.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: pageName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create page");
      // Store token locally for dashboard access
      const tokens = JSON.parse(localStorage.getItem("sl_tokens") || "{}");
      tokens[data.page.slug] = data.page.api_token;
      localStorage.setItem("sl_tokens", JSON.stringify(tokens));
      router.push(`/dashboard/${data.page.slug}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <header className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-2xl w-full text-center space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-sm font-medium border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              All Systems Operational
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              Status<span className="text-emerald-500">Lite</span>
            </h1>
            <p className="text-lg text-zinc-400 max-w-lg mx-auto">
              Ultra-minimalist hosted status pages. Create a beautiful status page
              for your services in seconds. No sign-up required.
            </p>
          </div>

          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="text"
              value={pageName}
              onChange={(e) => setPageName(e.target.value)}
              placeholder="Your project name..."
              className="flex-1 px-4 py-3 rounded-lg bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500"
              maxLength={64}
            />
            <button
              type="submit"
              disabled={loading || !pageName.trim()}
              className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {loading ? "Creating..." : "Create Page →"}
            </button>
          </form>
          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex flex-wrap justify-center gap-6 text-sm text-zinc-500">
            <span>✓ Free forever for 1 page</span>
            <span>✓ No sign-up needed</span>
            <span>✓ API access</span>
            <span>✓ Incident history</span>
          </div>
        </div>
      </header>

      {/* Features */}
      <section className="border-t border-zinc-800/50 px-4 py-16">
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 text-xl">⚡</div>
            <h3 className="font-semibold text-lg">Instant Setup</h3>
            <p className="text-zinc-400 text-sm">Create a status page in seconds. No account, no config files, no deployment.</p>
          </div>
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 text-xl">🔌</div>
            <h3 className="font-semibold text-lg">API-First</h3>
            <p className="text-zinc-400 text-sm">Update service statuses programmatically with a simple REST API and your token.</p>
          </div>
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 text-xl">📋</div>
            <h3 className="font-semibold text-lg">Incident Tracking</h3>
            <p className="text-zinc-400 text-sm">Log incidents with severity levels and status updates. Full timeline for your users.</p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-zinc-800/50 px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Simple Pricing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div className="border border-zinc-800 rounded-xl p-6 space-y-4">
              <h3 className="font-semibold text-lg">Free</h3>
              <p className="text-3xl font-bold">$0<span className="text-sm text-zinc-500 font-normal">/mo</span></p>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>✓ 1 status page</li>
                <li>✓ 5 services</li>
                <li>✓ Incident log</li>
                <li>✓ Public page</li>
              </ul>
            </div>
            <div className="border border-emerald-500/30 rounded-xl p-6 space-y-4 bg-emerald-500/5">
              <h3 className="font-semibold text-lg text-emerald-400">Pro</h3>
              <p className="text-3xl font-bold">$7<span className="text-sm text-zinc-500 font-normal">/mo</span></p>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li>✓ Unlimited pages</li>
                <li>✓ Unlimited services</li>
                <li>✓ Custom domain</li>
                <li>✓ API access</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/50 px-4 py-6 text-center text-zinc-600 text-sm">
        StatusLite — Open source status pages for everyone.
      </footer>
    </div>
  );
}
