import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { decrypt } from "@/lib/session";

const intlMiddleware = createMiddleware(routing);

const protectedPaths = ["/mypage", "/payment"];
const adminPaths = ["/admin"];
const authPaths = ["/login", "/signup"];

function getPathWithoutLocale(pathname: string): string {
  const localePattern = /^\/(ko|en)(\/|$)/;
  return pathname.replace(localePattern, "/");
}

export default async function middleware(req: NextRequest) {
  // Skip API routes and static files
  if (req.nextUrl.pathname.startsWith("/api") || req.nextUrl.pathname.startsWith("/_next")) {
    return NextResponse.next();
  }

  const path = getPathWithoutLocale(req.nextUrl.pathname);
  const session = await decrypt(req.cookies.get("session")?.value);

  // Detect locale from path for redirect URLs
  const localeMatch = req.nextUrl.pathname.match(/^\/(ko|en)/);
  const locale = localeMatch ? localeMatch[1] : "ko";

  // Redirect authenticated users away from auth pages
  if (session && authPaths.some((p) => path.startsWith(p))) {
    return NextResponse.redirect(new URL(`/${locale}/mypage`, req.url));
  }

  // Redirect unauthenticated users from protected paths
  if (!session && protectedPaths.some((p) => path.startsWith(p))) {
    return NextResponse.redirect(new URL(`/${locale}/login`, req.url));
  }

  // Redirect non-admin users from admin paths
  if (adminPaths.some((p) => path.startsWith(p))) {
    if (!session || session.userType !== "ADMIN") {
      return NextResponse.redirect(new URL(`/${locale}`, req.url));
    }
  }

  // Run intl middleware for all other routes
  return intlMiddleware(req);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|uploads|.*\\..*).*)" ],
};
