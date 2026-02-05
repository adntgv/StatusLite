"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { statusDot, statusLabel, severityColor, incidentStatusLabel, timeAgo } from "@/lib/utils";
import type { Service, Incident, ServiceStatus, IncidentSeverity, IncidentStatus } from "@/lib/supabase";
import Link from "next/link";

interface PageInfo {
  id: string;
  slug: string;
  name: string;
  description: string | null;
}

export default function DashboardPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [page, setPage] = useState<PageInfo | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Service form
  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceStatus, setNewServiceStatus] = useState<ServiceStatus>("operational");

  // Incident form
  const [showIncidentForm, setShowIncidentForm] = useState(false);
  const [incidentTitle, setIncidentTitle] = useState("");
  const [incidentDesc, setIncidentDesc] = useState("");
  const [incidentSeverity, setIncidentSeverity] = useState<IncidentSeverity>("minor");

  // Token input
  const [tokenInput, setTokenInput] = useState("");
  const [showTokenInput, setShowTokenInput] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/pages/${slug}`);
      if (!res.ok) throw new Error("Page not found");
      const data = await res.json();
      setPage(data.page);
      setServices(data.services);
      setIncidents(data.incidents);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error loading page");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchData();
    const tokens = JSON.parse(localStorage.getItem("sl_tokens") || "{}");
    if (tokens[slug]) {
      setToken(tokens[slug]);
    } else {
      setShowTokenInput(true);
    }
  }, [slug, fetchData]);

  const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  const addService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim() || !token) return;

    const res = await fetch(`/api/pages/${slug}/services`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ name: newServiceName.trim(), status: newServiceStatus }),
    });
    if (res.ok) {
      setNewServiceName("");
      fetchData();
    }
  };

  const updateServiceStatus = async (serviceId: string, status: ServiceStatus) => {
    await fetch(`/api/pages/${slug}/services/${serviceId}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  const deleteService = async (serviceId: string) => {
    await fetch(`/api/pages/${slug}/services/${serviceId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    fetchData();
  };

  const addIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentTitle.trim() || !token) return;

    const res = await fetch(`/api/pages/${slug}/incidents`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        title: incidentTitle.trim(),
        description: incidentDesc.trim() || null,
        severity: incidentSeverity,
      }),
    });
    if (res.ok) {
      setIncidentTitle("");
      setIncidentDesc("");
      setShowIncidentForm(false);
      fetchData();
    }
  };

  const updateIncidentStatus = async (incidentId: string, status: IncidentStatus) => {
    await fetch(`/api/pages/${slug}/incidents/${incidentId}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  const saveToken = () => {
    const tokens = JSON.parse(localStorage.getItem("sl_tokens") || "{}");
    tokens[slug] = tokenInput;
    localStorage.setItem("sl_tokens", JSON.stringify(tokens));
    setToken(tokenInput);
    setShowTokenInput(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-zinc-500">Loading...</div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Page Not Found</h1>
          <p className="text-zinc-500">{error}</p>
          <Link href="/" className="text-emerald-500 hover:underline">
            ← Back to home
          </Link>
        </div>
      </div>
    );
  }

  const statuses: ServiceStatus[] = ["operational", "degraded", "outage", "maintenance"];
  const incidentStatuses: IncidentStatus[] = ["investigating", "identified", "monitoring", "resolved"];

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Dashboard: {page.name}</h1>
            <Link href={`/s/${slug}`} className="text-sm text-emerald-500 hover:underline">
              View public page →
            </Link>
          </div>
          <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-300">
            ← Home
          </Link>
        </div>

        {/* Token prompt */}
        {showTokenInput && !token && (
          <div className="border border-yellow-500/30 rounded-xl p-5 bg-yellow-500/5 space-y-3">
            <p className="text-yellow-400 text-sm font-medium">Enter your API token to manage this page</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="API Token"
                className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white focus:outline-none focus:ring-1 focus:ring-yellow-500"
              />
              <button onClick={saveToken} className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 rounded-lg text-sm font-medium transition-colors">
                Save
              </button>
            </div>
          </div>
        )}

        {/* API Token display */}
        {token && (
          <div className="border border-zinc-800 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-500">API Token</span>
              <code className="text-xs text-zinc-400 bg-zinc-900 px-2 py-1 rounded font-mono">
                {token.slice(0, 8)}...{token.slice(-4)}
              </code>
            </div>
          </div>
        )}

        {/* Add Service */}
        {token && (
          <div className="border border-zinc-800 rounded-xl p-5 space-y-4">
            <h2 className="font-semibold">Services</h2>
            <form onSubmit={addService} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newServiceName}
                onChange={(e) => setNewServiceName(e.target.value)}
                placeholder="Service name..."
                className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <select
                value={newServiceStatus}
                onChange={(e) => setNewServiceStatus(e.target.value as ServiceStatus)}
                className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white focus:outline-none"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>{statusLabel(s)}</option>
                ))}
              </select>
              <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-sm font-medium transition-colors">
                Add
              </button>
            </form>

            {/* Service list */}
            <div className="divide-y divide-zinc-800">
              {services.map((service) => (
                <div key={service.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className={`text-lg ${statusDot(service.status)}`}>●</span>
                    <span className="font-medium">{service.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={service.status}
                      onChange={(e) => updateServiceStatus(service.id, e.target.value as ServiceStatus)}
                      className="px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-xs text-white focus:outline-none"
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>{statusLabel(s)}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => deleteService(service.id)}
                      className="text-red-500 hover:text-red-400 text-xs px-2 py-1"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
              {services.length === 0 && (
                <p className="py-3 text-zinc-500 text-sm">No services yet. Add one above.</p>
              )}
            </div>
          </div>
        )}

        {/* Incidents */}
        {token && (
          <div className="border border-zinc-800 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Incidents</h2>
              <button
                onClick={() => setShowIncidentForm(!showIncidentForm)}
                className="text-sm text-emerald-500 hover:text-emerald-400"
              >
                {showIncidentForm ? "Cancel" : "+ New Incident"}
              </button>
            </div>

            {showIncidentForm && (
              <form onSubmit={addIncident} className="space-y-3 border border-zinc-700 rounded-lg p-4">
                <input
                  type="text"
                  value={incidentTitle}
                  onChange={(e) => setIncidentTitle(e.target.value)}
                  placeholder="Incident title..."
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
                <textarea
                  value={incidentDesc}
                  onChange={(e) => setIncidentDesc(e.target.value)}
                  placeholder="Description (optional)..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
                />
                <div className="flex gap-2">
                  <select
                    value={incidentSeverity}
                    onChange={(e) => setIncidentSeverity(e.target.value as IncidentSeverity)}
                    className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm text-white focus:outline-none"
                  >
                    <option value="minor">Minor</option>
                    <option value="major">Major</option>
                    <option value="critical">Critical</option>
                  </select>
                  <button type="submit" className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm font-medium transition-colors">
                    Create Incident
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-zinc-800">
              {incidents.map((incident) => (
                <div key={incident.id} className="py-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs uppercase tracking-wider px-2 py-0.5 rounded border ${severityColor(incident.severity)}`}>
                        {incident.severity}
                      </span>
                      <span className="font-medium">{incident.title}</span>
                    </div>
                    <span className="text-xs text-zinc-500">{timeAgo(incident.created_at)}</span>
                  </div>
                  {incident.description && (
                    <p className="text-sm text-zinc-400">{incident.description}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">Status:</span>
                    <select
                      value={incident.status}
                      onChange={(e) => updateIncidentStatus(incident.id, e.target.value as IncidentStatus)}
                      className="px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-xs text-white focus:outline-none"
                    >
                      {incidentStatuses.map((s) => (
                        <option key={s} value={s}>{incidentStatusLabel(s)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
              {incidents.length === 0 && (
                <p className="py-3 text-zinc-500 text-sm">No incidents recorded.</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
