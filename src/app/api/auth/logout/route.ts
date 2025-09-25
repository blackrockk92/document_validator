import { NextRequest, NextResponse } from 'next/server'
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

export async function POST(request: NextRequest) {
  try {
    const response = new NextResponse(
      JSON.stringify({ success: true, message: 'Sikeres kijelentkezés' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )

    const session = await getIronSession<SessionData>(request, response, sessionOptions)
    session.destroy()

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Kijelentkezési hiba' },
      { status: 500 }
    )
  }
}