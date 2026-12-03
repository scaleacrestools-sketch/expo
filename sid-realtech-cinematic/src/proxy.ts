import { type NextRequest, NextResponse } from "next/server";

/**
 * Private preview gate. When PREVIEW_PASSWORD is set (Netlify environment
 * variable, never committed), every request needs HTTP Basic auth with any
 * username and that password. Remove the variable to make the site public.
 */
export function proxy(req: NextRequest) {
  const password = process.env.PREVIEW_PASSWORD;
  if (!password) return NextResponse.next();
  const header = req.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const supplied = decoded.slice(decoded.indexOf(":") + 1);
      if (supplied === password) return NextResponse.next();
    } catch {
      /* fall through to challenge */
    }
  }
  return new NextResponse("Private preview. Authentication required.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Ellington 86 preview", charset="UTF-8"', "X-Robots-Tag": "noindex" },
  });
}

export const config = { matcher: "/:path*" };
