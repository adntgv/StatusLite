import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(
  _request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  const { data: page, error } = await supabase
    .from('status_pages')
    .select('id, slug, name, description, created_at, updated_at')
    .eq('slug', slug)
    .single();

  if (error || !page) {
    return NextResponse.json({ error: 'Page not found' }, { status: 404 });
  }

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('page_id', page.id)
    .order('sort_order', { ascending: true });

  const { data: incidents } = await supabase
    .from('incidents')
    .select('*')
    .eq('page_id', page.id)
    .order('created_at', { ascending: false })
    .limit(20);

  return NextResponse.json({
    page,
    services: services || [],
    incidents: incidents || [],
  });
}
