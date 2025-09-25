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

export async function GET(request: NextRequest) {
  try {
    const response = new NextResponse()
    const session = await getIronSession<SessionData>(request, response, sessionOptions)

    if (!session.isLoggedIn || !session.userId) {
      return NextResponse.json(
        { isLoggedIn: false },
        { status: 200 }
      )
    }

    return NextResponse.json({
      isLoggedIn: true,
      user: {
        id: session.userId,
        username: session.username,
        role: session.role
      }
    })
  } catch (error) {
    console.error('Session check error:', error)
    return NextResponse.json(
      { isLoggedIn: false, error: 'Munkamenet ellenőrzési hiba' },
      { status: 500 }
    )
  }
}