import { NextResponse, type NextRequest } from 'next/server';
import { getProductsByIds } from '@/lib/queries/catalog';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX = 30;

/**
 * GET /api/productos?ids=a,b,c[&detalle=1]
 * Datos públicos y vigentes de los productos de «Mi lista» o «Vistos recientemente» (sin costos).
 */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get('ids') ?? '';
  const ids = [...new Set(raw.split(',').map((s) => s.trim()).filter(Boolean))];
  if (ids.length === 0) return NextResponse.json({ items: [], variants: [] });
  if (ids.length > MAX || !ids.every((id) => UUID.test(id))) {
    return NextResponse.json({ error: 'ids inválidos' }, { status: 400 });
  }
  const withVariants = request.nextUrl.searchParams.get('detalle') === '1';
  const data = await getProductsByIds(ids.map((s) => s.toLowerCase()), withVariants);
  return NextResponse.json(data, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' } });
}
