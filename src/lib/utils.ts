import { ServiceStatus, IncidentSeverity, IncidentStatus } from './supabase';

export function statusColor(status: ServiceStatus): string {
  switch (status) {
    case 'operational': return 'bg-emerald-500';
    case 'degraded': return 'bg-yellow-500';
    case 'outage': return 'bg-red-500';
    case 'maintenance': return 'bg-blue-500';
    default: return 'bg-gray-500';
  }
}

export function statusDot(status: ServiceStatus): string {
  switch (status) {
    case 'operational': return 'text-emerald-500';
    case 'degraded': return 'text-yellow-500';
    case 'outage': return 'text-red-500';
    case 'maintenance': return 'text-blue-500';
    default: return 'text-gray-500';
  }
}

export function statusLabel(status: ServiceStatus): string {
  switch (status) {
    case 'operational': return 'Operational';
    case 'degraded': return 'Degraded Performance';
    case 'outage': return 'Major Outage';
    case 'maintenance': return 'Under Maintenance';
    default: return 'Unknown';
  }
}

export function severityColor(severity: IncidentSeverity): string {
  switch (severity) {
    case 'minor': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
    case 'major': return 'text-orange-400 bg-orange-400/10 border-orange-400/20';
    case 'critical': return 'text-red-400 bg-red-400/10 border-red-400/20';
    default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
  }
}

export function incidentStatusLabel(status: IncidentStatus): string {
  switch (status) {
    case 'investigating': return 'Investigating';
    case 'identified': return 'Identified';
    case 'monitoring': return 'Monitoring';
    case 'resolved': return 'Resolved';
    default: return 'Unknown';
  }
}

export function overallStatus(services: { status: ServiceStatus }[]): { label: string; color: string } {
  if (services.length === 0) return { label: 'No services', color: 'text-gray-400' };
  if (services.some(s => s.status === 'outage')) return { label: 'Major Outage', color: 'text-red-500' };
  if (services.some(s => s.status === 'degraded')) return { label: 'Partial Outage', color: 'text-yellow-500' };
  if (services.some(s => s.status === 'maintenance')) return { label: 'Maintenance', color: 'text-blue-500' };
  return { label: 'All Systems Operational', color: 'text-emerald-500' };
}

export function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}
