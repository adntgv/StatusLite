"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { statusDot, statusLabel, severityColor, incidentStatusLabel, overallStatus, timeAgo } from "@/lib/utils";
import type { Service, Incident, ServiceStatus } from "@/lib/supabase";

interface PageData {
  page: { name: string; slug: string; description: string | null };
  services: Service[];
  incidents: Incident[];
}

export default function PublicStatusPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [data, setData] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/pages/${slug}`)
      .then((res) => {
        if (!res.ok) throw new Error("Page not found");
        return res.json();
      })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-zinc-500">Loading...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Page Not Found</h1>
          <p className="text-zinc-500">This status page doesn&apos;t exist.</p>
        </div>
      </div>
    );
  }

  const overall = overallStatus(data.services);
  const activeIncidents = data.incidents.filter((i) => i.status !== "resolved");
  const resolvedIncidents = data.incidents.filter((i) => i.status === "resolved");

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">{data.page.name}</h1>
          {data.page.description && (
            <p className="text-zinc-400">{data.page.description}</p>
          )}
        </div>

        {/* Overall Status */}
        <div className="border border-zinc-800 rounded-xl p-6">
          <div className="flex items-center gap-3">
            <span className={`text-2xl ${overall.color}`}>●</span>
            <span className={`text-xl font-semibold ${overall.color}`}>
              {overall.label}
            </span>
          </div>
        </div>

        {/* Services */}
        {data.services.length > 0 && (
          <div className="border border-zinc-800 rounded-xl divide-y divide-zinc-800">
            {data.services.map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between px-6 py-4"
              >
                <div>
                  <span className="font-medium">{service.name}</span>
                  {service.description && (
                    <p className="text-sm text-zinc-500">{service.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-zinc-400">
                    {statusLabel(service.status as ServiceStatus)}
                  </span>
                  <span className={`text-lg ${statusDot(service.status as ServiceStatus)}`}>●</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Active Incidents */}
        {activeIncidents.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-red-400">Active Incidents</h2>
            {activeIncidents.map((incident) => (
              <div
                key={incident.id}
                className={`border rounded-xl p-5 space-y-2 ${severityColor(incident.severity)}`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{incident.title}</h3>
                  <span className="text-xs uppercase tracking-wider opacity-75">
                    {incident.severity}
                  </span>
                </div>
                {incident.description && (
                  <p className="text-sm opacity-80">{incident.description}</p>
                )}
                <div className="flex items-center gap-3 text-xs opacity-60">
                  <span>{incidentStatusLabel(incident.status)}</span>
                  <span>•</span>
                  <span>{timeAgo(incident.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Resolved Incidents */}
        {resolvedIncidents.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-zinc-400">Past Incidents</h2>
            {resolvedIncidents.map((incident) => (
              <div
                key={incident.id}
                className="border border-zinc-800 rounded-xl p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{incident.title}</h3>
                  <span className="text-xs text-zinc-500 uppercase tracking-wider">
                    {incident.severity}
                  </span>
                </div>
                {incident.description && (
                  <p className="text-sm text-zinc-500">{incident.description}</p>
                )}
                <div className="flex items-center gap-3 text-xs text-zinc-600">
                  <span className="text-emerald-500">Resolved</span>
                  <span>•</span>
                  <span>{timeAgo(incident.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-sm text-zinc-600 pt-4">
          Powered by <span className="text-zinc-400">StatusLite</span>
        </div>
      </div>
    </div>
  );
}
