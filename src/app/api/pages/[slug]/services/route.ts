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

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('page_id', page.id)
    .order('sort_order', { ascending: true });

  return NextResponse.json({ services: services || [] });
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
    const { name, status = 'operational', description } = body;

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Service name is required' }, { status: 400 });
    }

    const validStatuses = ['operational', 'degraded', 'outage', 'maintenance'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Get max sort order
    const { data: maxService } = await supabase
      .from('services')
      .select('sort_order')
      .eq('page_id', page.id)
      .order('sort_order', { ascending: false })
      .limit(1)
      .single();

    const sort_order = (maxService?.sort_order ?? -1) + 1;

    const { data: service, error } = await supabase
      .from('services')
      .insert({
        page_id: page.id,
        name: name.trim(),
        status,
        description: description || null,
        sort_order,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: 'Failed to create service' }, { status: 500 });
    }

    return NextResponse.json({ service }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
