import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_URL, SUPABASE_ANON } from "@/lib/supabase/client";
const ADMIN = "/painel-adm-jinclap-secret";
type CookieToSet = { name: string; value: string; options?: CookieOptions };
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON, {
    cookies: {
      getAll() { return request.cookies.getAll(); },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const isLogin = path === `${ADMIN}/login`;
  if (path.startsWith(ADMIN) && !user && !isLogin) { const url = request.nextUrl.clone(); url.pathname = `${ADMIN}/login`; return NextResponse.redirect(url); }
  if (isLogin && user) { const url = request.nextUrl.clone(); url.pathname = ADMIN; return NextResponse.redirect(url); }
  return response;
}
export const config = { matcher: ["/painel-adm-jinclap-secret/:path*", "/painel-adm-jinclap-secret"] };
