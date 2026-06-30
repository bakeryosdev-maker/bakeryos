import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_ROUTES = [
  '/login',
  '/signup',
  '/reset-password',
  '/update-password',
];

const PUBLIC_API_ROUTES = [
  '/api/auth/callback',
  '/api/auth/debug',
];

const ROLE_ROUTES: Record<string, string> = {
  '/settings': 'admin',
  '/employees': 'manager',
};

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_ROUTES.some((route) => pathname === route || pathname.startsWith(route + '/'))) return true;
  if (PUBLIC_API_ROUTES.some((route) => pathname.startsWith(route))) return true;
  return false;
}

function getRequiredRole(pathname: string): string | null {
  const matched = Object.entries(ROLE_ROUTES).find(([path]) =>
    pathname === path || pathname.startsWith(path + '/'),
  );
  return matched ? matched[1] : null;
}

const ROLE_WEIGHT: Record<string, number> = {
  admin: 100,
  manager: 50,
  staff: 10,
};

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
        get(name: string) {
          return request.cookies.get(name)?.value ?? null;
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  if (!user && !isPublicRoute(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (user && PUBLIC_ROUTES.includes(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  if (user) {
    const requiredRole = getRequiredRole(request.nextUrl.pathname);
    if (requiredRole) {
      const role = (user.user_metadata?.role as string) ?? 'staff';
      if ((ROLE_WEIGHT[role] ?? 0) < (ROLE_WEIGHT[requiredRole] ?? 0)) {
        const url = request.nextUrl.clone();
        url.pathname = '/';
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
