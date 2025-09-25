import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { getIronSession } from 'iron-session'

interface SessionData {
  userId: string
  username: string
  role: string
  isLoggedIn: boolean
}

const sessionOptions = {
  password: process.env.SESSION_SECRET || 'default-session-secret-change-this-in-production',
  cookieName: 'document-management-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
  },
}

export async function POST(request: NextRequest) {
  try {
    console.log('Login attempt started')
    const { username, password } = await request.json()
    console.log('Login data:', { username, password: password ? '***' : 'missing' })

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Felhasználónév és jelszó megadása kötelező' },
        { status: 400 }
      )
    }

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { username }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Hibás felhasználónév vagy jelszó' },
        { status: 401 }
      )
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password)

    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Hibás felhasználónév vagy jelszó' },
        { status: 401 }
      )
    }

    // Create session
    const response = new NextResponse(
      JSON.stringify({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    )

    const session = await getIronSession<SessionData>(request, response, sessionOptions)
    session.userId = user.id
    session.username = user.username
    session.role = user.role
    session.isLoggedIn = true
    await session.save()

    return response
  } catch (error) {
    console.error('Login error details:', error)
    return NextResponse.json(
      {
        error: 'Bejelentkezési hiba',
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}