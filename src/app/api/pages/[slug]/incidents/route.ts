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

export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { data: page } = await supabase
    .from('status_pages')
    .select('id')
    .eq('slug', params.slug)
    .single();

  if (!page) {
    return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  }

  const { data: incidents } = await supabase
    .from('incidents')
    .select('*')
    .eq('page_id', page.id)
    .order('created_at', { ascending: false })
    .limit(50);

  return NextResponse.json({ incidents: incidents || [] });
}

export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const page = await authenticate(params.slug, request);
  if (!page) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, description, severity = 'minor', status = 'investigating' } = body;

    if (!title || typeof title !== 'string') {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const validSeverities = ['minor', 'major', 'critical'];
    if (!validSeverities.includes(severity)) {
      return NextResponse.json({ error: 'Invalid severity' }, { status: 400 });
    }

    const validStatuses = ['investigating', 'identified', 'monitoring', 'resolved'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    const { data: incident, error } = await supabase
      .from('incidents')
      .insert({
        page_id: page.id,
        title: title.trim(),
        description: description || null,
        severity,
        status,
        resolved_at: status === 'resolved' ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: 'Failed to create incident' }, { status: 500 });
    }

    return NextResponse.json({ incident }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
