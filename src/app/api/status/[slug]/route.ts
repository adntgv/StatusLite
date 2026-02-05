import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

/**
 * POST /api/status/{slug}
 * Update service statuses programmatically.
 * 
 * Headers: Authorization: Bearer <api_token>
 * Body: { "services": { "API Server": "operational", "Database": "degraded" } }
 * 
 * Or update a single service:
 * Body: { "name": "API Server", "status": "operational" }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const auth = request.headers.get('authorization');
  const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null;

  if (!token) {
    return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
  }

  const { data: page } = await supabase
    .from('status_pages')
    .select('id, api_token')
    .eq('slug', params.slug)
    .single();

  if (!page || page.api_token !== token) {
    return NextResponse.json({ error: 'Invalid token or page not found' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const validStatuses = ['operational', 'degraded', 'outage', 'maintenance'];
    const results: Record<string, string> = {};

    if (body.services && typeof body.services === 'object') {
      // Bulk update: { services: { "API": "operational", "DB": "degraded" } }
      for (const [name, status] of Object.entries(body.services)) {
        if (typeof status !== 'string' || !validStatuses.includes(status)) {
          results[name] = `error: invalid status '${status}'`;
          continue;
        }

        const { data: service } = await supabase
          .from('services')
          .select('id')
          .eq('page_id', page.id)
          .eq('name', name)
          .single();

        if (!service) {
          results[name] = 'error: service not found';
          continue;
        }

        await supabase
          .from('services')
          .update({ status, updated_at: new Date().toISOString() })
          .eq('id', service.id);

        results[name] = status;
      }
    } else if (body.name && body.status) {
      // Single update: { name: "API", status: "operational" }
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json({ error: `Invalid status '${body.status}'` }, { status: 400 });
      }

      const { data: service } = await supabase
        .from('services')
        .select('id')
        .eq('page_id', page.id)
        .eq('name', body.name)
        .single();

      if (!service) {
        return NextResponse.json({ error: 'Service not found' }, { status: 404 });
      }

      await supabase
        .from('services')
        .update({ status: body.status, updated_at: new Date().toISOString() })
        .eq('id', service.id);

      results[body.name] = body.status;
    } else {
      return NextResponse.json({ error: 'Provide either {services: {...}} or {name, status}' }, { status: 400 });
    }

    return NextResponse.json({ updated: results });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

/**
 * GET /api/status/{slug}
 * Public endpoint to get current status.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { data: page } = await supabase
    .from('status_pages')
    .select('id, slug, name, description')
    .eq('slug', params.slug)
    .single();

  if (!page) {
    return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  }

  const { data: services } = await supabase
    .from('services')
    .select('name, status, updated_at')
    .eq('page_id', page.id)
    .order('sort_order', { ascending: true });

  const { data: incidents } = await supabase
    .from('incidents')
    .select('title, severity, status, created_at, resolved_at')
    .eq('page_id', page.id)
    .order('created_at', { ascending: false })
    .limit(10);

  return NextResponse.json({
    page: { name: page.name, slug: page.slug, description: page.description },
    services: services || [],
    incidents: incidents || [],
  });
}
