import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    console.log('Testing Prisma connection...')

    // Test if prisma object exists
    if (!prisma) {
      return NextResponse.json({
        error: 'Prisma is undefined',
        success: false
      })
    }

    console.log('Prisma object exists, testing connection...')

    // Try to count users
    const userCount = await prisma.user.count()
    console.log('User count:', userCount)

    // Try to find admin user
    const adminUser = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
      select: { id: true, username: true, role: true }
    })

    return NextResponse.json({
      success: true,
      userCount,
      adminUser,
      prismaVersion: require('@prisma/client').version || 'unknown'
    })
  } catch (error) {
    console.error('Prisma test error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      prismaExists: !!prisma
    }, { status: 500 })
  }
}