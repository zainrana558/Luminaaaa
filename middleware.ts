import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { getCsrfCookieConfig, CSRF_COOKIE_NAME } from "@/lib/security/csrf";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "anonymous";
}

async function applyApiRateLimit(request: NextRequest): Promise<NextResponse | null> {
  const path = request.nextUrl.pathname;
  if (!path.startsWith("/api/") || path === "/api/csrf") {
    return null;
  }

  const ip = getClientIp(request);
  const limits: Record<string, { limit: number; window: number }> = {
    "/api/embed": { limit: 100, window: 60 },
    "/api/tmdb": { limit: 60, window: 60 },
    "/api/search": { limit: 30, window: 60 },
  };

  const matched = Object.entries(limits).find(([prefix]) => path.startsWith(prefix));
  const config = matched?.[1] ?? { limit: 120, window: 60 };
  const key = `api:${matched?.[0] ?? path}:${ip}`;

  const result = await checkRateLimit(key, config);
  if (!result.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(result.resetIn),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  return null;
}

function ensureCsrfCookie(request: NextRequest, response: NextResponse): void {
  if (request.cookies.get(CSRF_COOKIE_NAME)?.value) return;
  const config = getCsrfCookieConfig();
  response.cookies.set(config.name, config.value, {
    httpOnly: config.httpOnly,
    secure: config.secure,
    sameSite: config.sameSite as "strict",
    maxAge: config.maxAge,
    path: config.path,
  });
}

export async function middleware(request: NextRequest) {
  const rateLimited = await applyApiRateLimit(request);
  if (rateLimited) return rateLimited;

  const response = await updateSession(request);
  ensureCsrfCookie(request, response);
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|Apple.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
