import { NextRequest, NextResponse } from 'next/server'
import { UserRole } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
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

// Check if user is admin
async function isAdmin(request: NextRequest): Promise<boolean> {
  try {
    const response = new NextResponse()
    const session = await getIronSession<SessionData>(request, response, sessionOptions)
    return session.isLoggedIn && session.role === 'ADMIN'
  } catch {
    return false
  }
}

export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json(
        { error: 'Nincs jogosultságod ehhez a művelethez' },
        { status: 403 }
      )
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(users)
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Hiba történt a felhasználók betöltése során' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json(
        { error: 'Nincs jogosultságod ehhez a művelethez' },
        { status: 403 }
      )
    }

    const { username, password, role } = await request.json()

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Felhasználónév és jelszó megadása kötelező' },
        { status: 400 }
      )
    }

    if (!['ADMIN', 'USER'].includes(role)) {
      return NextResponse.json(
        { error: 'Érvénytelen szerepkör' },
        { status: 400 }
      )
    }

    // Check if username already exists
    const existingUser = await prisma.user.findUnique({
      where: { username }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Ez a felhasználónév már foglalt' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        role: role as UserRole,
      },
      select: {
        id: true,
        username: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      }
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json(
      { error: 'Hiba történt a felhasználó létrehozása során' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) {
      return NextResponse.json(
        { error: 'Nincs jogosultságod ehhez a művelethez' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'Felhasználó ID megadása kötelező' },
        { status: 400 }
      )
    }

    // Get current user's session to prevent self-deletion
    const response = new NextResponse()
    const session = await getIronSession<SessionData>(request, response, sessionOptions)

    if (session.userId === id) {
      return NextResponse.json(
        { error: 'Nem törölheted saját magadat' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Felhasználó nem található' },
        { status: 404 }
      )
    }

    await prisma.user.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json(
      { error: 'Hiba történt a felhasználó törlése során' },
      { status: 500 }
    )
  }
}