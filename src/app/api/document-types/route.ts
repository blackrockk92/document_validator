import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const documentTypes = await prisma.documentType.findMany({
      orderBy: {
        name: 'asc'
      }
    })

    return NextResponse.json(documentTypes)
  } catch (error) {
    console.error('Error fetching document types:', error)
    return NextResponse.json({ error: 'Failed to fetch document types' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name } = await request.json()

    if (!name || name.trim() === '') {
      return NextResponse.json({ error: 'Document type name is required' }, { status: 400 })
    }

    const documentType = await prisma.documentType.create({
      data: {
        name: name.trim()
      }
    })

    return NextResponse.json(documentType)
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      return NextResponse.json({ error: 'Document type already exists' }, { status: 409 })
    }
    console.error('Error creating document type:', error)
    return NextResponse.json({ error: 'Failed to create document type' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, name } = await request.json()

    if (!id || !name || name.trim() === '') {
      return NextResponse.json({ error: 'ID and name are required' }, { status: 400 })
    }

    const documentType = await prisma.documentType.update({
      where: { id },
      data: { name: name.trim() }
    })

    return NextResponse.json(documentType)
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
      return NextResponse.json({ error: 'Document type name already exists' }, { status: 409 })
    }
    console.error('Error updating document type:', error)
    return NextResponse.json({ error: 'Failed to update document type' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Document type ID is required' }, { status: 400 })
    }

    // Check if there are any documents using this type
    const documentsCount = await prisma.document.count({
      where: { documentTypeId: id }
    })

    if (documentsCount > 0) {
      return NextResponse.json({
        error: 'Cannot delete document type that is being used by documents'
      }, { status: 409 })
    }

    await prisma.documentType.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting document type:', error)
    return NextResponse.json({ error: 'Failed to delete document type' }, { status: 500 })
  }
}