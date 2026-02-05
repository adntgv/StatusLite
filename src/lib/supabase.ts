import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://fjmriicjrvypzamxlhdi.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZqbXJpaWNqcnZ5cHphbXhsaGRpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk0MjEyOTIsImV4cCI6MjA3NDk5NzI5Mn0.Ejm6MqbsPD3zLj3Lk7_UP4zQSi4P8nqYPjTfj0J0Qis';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ServiceStatus = 'operational' | 'degraded' | 'outage' | 'maintenance';

export interface StatusPage {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  api_token: string;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  page_id: string;
  name: string;
  status: ServiceStatus;
  description: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type IncidentSeverity = 'minor' | 'major' | 'critical';
export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved';

export interface Incident {
  id: string;
  page_id: string;
  title: string;
  description: string | null;
  severity: IncidentSeverity;
  status: IncidentStatus;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
}
