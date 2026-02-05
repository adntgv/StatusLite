-- StatusLite: Initial schema migration
-- Run this in your Supabase SQL editor

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Status Pages
CREATE TABLE status_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  api_token TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Services
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id UUID NOT NULL REFERENCES status_pages(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'operational' CHECK (status IN ('operational', 'degraded', 'outage', 'maintenance')),
  description TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Incidents
CREATE TABLE incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_id UUID NOT NULL REFERENCES status_pages(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  severity TEXT NOT NULL DEFAULT 'minor' CHECK (severity IN ('minor', 'major', 'critical')),
  status TEXT NOT NULL DEFAULT 'investigating' CHECK (status IN ('investigating', 'identified', 'monitoring', 'resolved')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_services_page_id ON services(page_id);
CREATE INDEX idx_incidents_page_id ON incidents(page_id);
CREATE INDEX idx_status_pages_slug ON status_pages(slug);

-- Row-Level Security
ALTER TABLE status_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

-- Public read access for status pages
CREATE POLICY "Public can read status pages" ON status_pages FOR SELECT USING (true);
CREATE POLICY "Public can read services" ON services FOR SELECT USING (true);
CREATE POLICY "Public can read incidents" ON incidents FOR SELECT USING (true);

-- Allow inserts/updates/deletes via service role or anon (API routes handle auth via token)
CREATE POLICY "Allow all inserts on status_pages" ON status_pages FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all updates on status_pages" ON status_pages FOR UPDATE USING (true);

CREATE POLICY "Allow all inserts on services" ON services FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all updates on services" ON services FOR UPDATE USING (true);
CREATE POLICY "Allow all deletes on services" ON services FOR DELETE USING (true);

CREATE POLICY "Allow all inserts on incidents" ON incidents FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow all updates on incidents" ON incidents FOR UPDATE USING (true);
