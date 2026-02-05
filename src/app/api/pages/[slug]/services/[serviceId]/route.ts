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
  { params }: { params: { slug: string; serviceId: string } }
) {
  const page = await authenticate(params.slug, request);
  if (!page) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (body.name) updates.name = body.name;
    if (body.status) {
      const validStatuses = ['operational', 'degraded', 'outage', 'maintenance'];
      if (!validStatuses.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      updates.status = body.status;
    }
    if (body.description !== undefined) updates.description = body.description;
    updates.updated_at = new Date().toISOString();

    const { data: service, error } = await supabase
      .from('services')
      .update(updates)
      .eq('id', params.serviceId)
      .eq('page_id', page.id)
      .select()
      .single();

    if (error || !service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json({ service });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string; serviceId: string } }
) {
  const page = await authenticate(params.slug, request);
  if (!page) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { error } = await supabase
    .from('services')
    .delete()
    .eq('id', params.serviceId)
    .eq('page_id', page.id);

  if (error) {
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
