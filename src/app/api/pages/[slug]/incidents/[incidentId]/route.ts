import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

async function authenticate(slug: string, request: NextRequest) {
  const auth = request.headers.get('authorization');
  const token = auth?.startsWith('Bearer ') ? auth.slice(7) : null;

  if (!token) return null;

  const { data: page } = await supabase
    .from('status_pages')
    .select('id, api_token')
    .eq('slug', slug)
    .single();

  if (!page || page.api_token !== token) return null;
  return page;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { slug: string; incidentId: string } }
) {
  const page = await authenticate(params.slug, request);
  if (!page) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (body.title) updates.title = body.title;
    if (body.description !== undefined) updates.description = body.description;
    if (body.severity) {
      const validSeverities = ['minor', 'major', 'critical'];
      if (!validSeverities.includes(body.severity)) {
        return NextResponse.json({ error: 'Invalid severity' }, { status: 400 });
      }
      updates.severity = body.severity;
    }
    if (body.status) {
      const validStatuses = ['investigating', 'identified', 'monitoring', 'resolved'];
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      updates.status = body.status;
      if (body.status === 'resolved') {
        updates.resolved_at = new Date().toISOString();
      }
    }
    updates.updated_at = new Date().toISOString();

    const { data: incident, error } = await supabase
      .from('incidents')
      .update(updates)
      .eq('id', params.incidentId)
      .eq('page_id', page.id)
      .select()
      .single();

    if (error || !incident) {
      return NextResponse.json({ error: 'Incident not found' }, { status: 404 });
    }

    return NextResponse.json({ incident });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
