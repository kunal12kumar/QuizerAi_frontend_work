import { NextResponse } from "next/server"

const PROTECTED_PREFIXES = [
  "/admin/dashboard",
  "/school/dashboard",
  "/teacher/dashboard",
  "/student/dashboard",
]

export function middleware(request) {
  const { pathname } = request.nextUrl
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))

  if (isProtected) {
    const token = request.cookies.get("quizerai_token")?.value
    if (!token) {
      const loginUrl = new URL("/login", request.url)
      loginUrl.searchParams.set("next", pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/school/:path*",
    "/teacher/:path*",
    "/student/:path*",
  ],
}
