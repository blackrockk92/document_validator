import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const messages = await prisma.chatMessage.findMany({
      orderBy: {
        createdAt: 'asc'
      }
    })

    return NextResponse.json(messages)
  } catch (error) {
    console.error('Error fetching chat messages:', error)
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { content, role } = await request.json()

    if (!content || !role) {
      return NextResponse.json({ error: 'Content and role are required' }, { status: 400 })
    }

    const userMessage = await prisma.chatMessage.create({
      data: {
        content,
        role
      }
    })

    // Simulate AI response
    let aiResponse = ''
    const lowerContent = content.toLowerCase()

    if (lowerContent.includes('dokumentum') || lowerContent.includes('document')) {
      const documentCount = await prisma.document.count()
      const validatedCount = await prisma.document.count({
        where: { validationStatus: 'VALIDATED' }
      })
      const pendingCount = await prisma.document.count({
        where: { validationStatus: 'PENDING' }
      })

      aiResponse = `Jelenleg ${documentCount} dokumentum van a rendszerben. Ebből ${validatedCount} validált, ${pendingCount} pedig még validáció alatt áll.`
    } else if (lowerContent.includes('típus') || lowerContent.includes('type')) {
      const documentTypes = await prisma.documentType.findMany()
      aiResponse = `A következő dokumentum típusok vannak konfigurálva: ${documentTypes.map(t => t.name).join(', ')}.`
    } else if (lowerContent.includes('segítség') || lowerContent.includes('help')) {
      aiResponse = `Szívesen segítek! Kérdezhetsz a dokumentumokról, típusokról, validációról vagy a rendszer funkcióiról. Mit szeretnél tudni?`
    } else if (lowerContent.includes('validáció') || lowerContent.includes('validation')) {
      aiResponse = `A validáció során az AI agent ellenőrzi, hogy a feltöltött dokumentum tartalma megfelel-e a kiválasztott dokumentum típusnak. Ez általában 2-5 másodpercet vesz igénybe.`
    } else {
      aiResponse = `Köszönöm a kérdését! Jelenleg egy egyszerű AI asszisztenst szimuláok. Kérdezhet a dokumentum managementről, validációról vagy a rendszer funkcióiról.`
    }

    const assistantMessage = await prisma.chatMessage.create({
      data: {
        content: aiResponse,
        role: 'assistant'
      }
    })

    return NextResponse.json([userMessage, assistantMessage])
  } catch (error) {
    console.error('Error creating chat message:', error)
    return NextResponse.json({ error: 'Failed to create message' }, { status: 500 })
  }
}