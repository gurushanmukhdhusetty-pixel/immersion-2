import { NextResponse, type NextRequest } from "next/server";

// Expose the requested path to the layout so the notice gate can return visitors to it.
export function middleware(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set("x-path", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}
export const config = { matcher: ["/((?!_next|favicon.ico|.*\\..*).*)"] };
