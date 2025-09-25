import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getIronSession } from 'iron-session'

interface SessionData {
  userId?: string
  username?: string
  role?: string
  isLoggedIn?: boolean
}

const sessionOptions = {
  password: process.env.SESSION_SECRET || 'default-session-secret-change-this-in-production',
  cookieName: 'document-management-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}

// Protected routes that require authentication
const protectedRoutes = [
  '/',
  '/upload',
  '/validation',
  '/maintenance',
  '/api/documents',
  '/api/document-types',
  '/api/users',
  '/api/upload',
]

// Routes that are only accessible by admins
const adminOnlyRoutes = [
  '/maintenance',
  '/api/users',
  '/validation',
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip middleware for login page, auth API routes, webhooks, and static files
  if (
    pathname === '/login' ||
    pathname === '/test-login' ||
    pathname.startsWith('/api/auth/') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.endsWith('.ico') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.jpg') ||
    pathname.endsWith('.jpeg') ||
    pathname.endsWith('.gif') ||
    pathname.endsWith('.svg') ||
    pathname.startsWith('/api/uploads') || // Allow file uploads/downloads
    pathname === '/api/documents/validate-callback' // Allow n8n webhook callbacks
  ) {
    return NextResponse.next()
  }

  // Check if the route requires protection
  const isProtectedRoute = protectedRoutes.some(route =>
    pathname === route || pathname.startsWith(route + '/')
  )

  if (!isProtectedRoute) {
    return NextResponse.next()
  }

  try {
    const response = NextResponse.next()
    const session = await getIronSession<SessionData>(request, response, sessionOptions)

    // Check if user is logged in
    if (!session.isLoggedIn || !session.userId) {
      // Redirect to login page
      const loginUrl = new URL('/login', request.url)
      return NextResponse.redirect(loginUrl)
    }

    // Check admin-only routes
    const isAdminOnlyRoute = adminOnlyRoutes.some(route =>
      pathname === route || pathname.startsWith(route + '/')
    )

    if (isAdminOnlyRoute && session.role !== 'ADMIN') {
      // Redirect to homepage for non-admin users trying to access admin routes
      const homeUrl = new URL('/', request.url)
      return NextResponse.redirect(homeUrl)
    }

    // Add user info to headers for API routes
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', session.userId)
    requestHeaders.set('x-user-role', session.role || 'USER')
    requestHeaders.set('x-username', session.username || '')

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  } catch (error) {
    console.error('Middleware error:', error)
    // Redirect to login on any error
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api/auth (authentication routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
}