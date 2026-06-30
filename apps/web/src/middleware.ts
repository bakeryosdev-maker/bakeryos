import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_ROUTES = [
  '/login',
  '/signup',
  '/reset-password',
  '/update-password',
];

const PUBLIC_API_ROUTES = [
  '/api/health',
  '/api/auth/callback',
];

const PUBLIC_PATTERNS = [
  '/_next',
  '/favicon.ico',
  '/images',
];

const ROLE_ROUTES: Record<string, string> = {
  '/dashboard/admin': 'admin',
  '/dashboard/settings': 'admin',
  '/dashboard/employees': 'manager',
  '/dashboard/analytics': 'manager',
};

function isPublicRoute(pathname: string): boolean {
  if (pathname === '/') return true;
  if (PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(route + '/'))) return true;
  if (PUBLIC_API_ROUTES.some((route) => pathname.startsWith(route))) return true;
  if (PUBLIC_PATTERNS.some((pattern) => pathname.startsWith(pattern))) return true;
  if (/\.(svg|png|jpg|jpeg|gif|webp)$/.test(pathname)) return true;
  return false;
}

function getRequiredRole(pathname: string): string | null {
  const matched = Object.entries(ROLE_ROUTES).find(([path]) =>
    pathname === path || pathname.startsWith(path + '/'),
  );
  return matched ? matched[1] : null;
}

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headersToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          if (headersToSet) {
            Object.entries(headersToSet).forEach(([key, value]) =>
              supabaseResponse.headers.set(key, value),
            );
          }
        },
      },
    },
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user && !isPublicRoute(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (user && isPublicRoute(request.nextUrl.pathname) && request.nextUrl.pathname !== '/') {
    if (PUBLIC_ROUTES.includes(request.nextUrl.pathname)) {
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
  }

  if (user) {
    const requiredRole = getRequiredRole(request.nextUrl.pathname);
    if (requiredRole) {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      const metadata = currentUser?.user_metadata;
      const role = (metadata?.role as string) ?? 'staff';

      const roleWeight: Record<string, number> = {
        admin: 100,
        manager: 50,
        staff: 10,
      };

      if ((roleWeight[role] ?? 0) < (roleWeight[requiredRole] ?? 0)) {
        const url = request.nextUrl.clone();
        url.pathname = '/dashboard';
        return NextResponse.redirect(url);
      }
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
