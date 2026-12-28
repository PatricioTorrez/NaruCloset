import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { ACCESS_COOKIE, ACCESS_MAX_AGE, ACCESS_PARAM, accessFingerprint, isValidCookie, isValidKey } from '@/lib/auth/access-key';

/**
 * Refresca la sesión de Supabase y hace una verificación optimista de /admin.
 * No es la barrera de seguridad: el layout del panel, las Server Actions, las funciones
 * RPC y RLS verifican el rol por su cuenta (docs/SECURITY.md §2).
 */
export async function proxy(request: NextRequest) {
  const expected = await accessFingerprint();
  const isLogin = request.nextUrl.pathname === '/admin/login';

  // Enlace secreto: deja la cookie y quita la llave de la URL.
  if (expected && isLogin && (await isValidKey(request.nextUrl.searchParams.get(ACCESS_PARAM), expected))) {
    const clean = request.nextUrl.clone();
    clean.search = '';
    const res = NextResponse.redirect(clean);
    setAccessCookie(res, expected);
    res.headers.set('Referrer-Policy', 'no-referrer');
    return res;
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();

  if (expected && !isValidCookie(request.cookies.get(ACCESS_COOKIE)?.value, expected)) {
    // Sin sesión ni enlace, el panel no existe para quien pregunta.
    if (!data?.claims) return NextResponse.rewrite(new URL('/pagina-no-encontrada', request.url));
    setAccessCookie(response, expected);
  }

  if (!data?.claims && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return response;
}

function setAccessCookie(response: NextResponse, value: string) {
  response.cookies.set(ACCESS_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ACCESS_MAX_AGE,
  });
}

export const config = {
  matcher: ['/admin/:path*'],
};
