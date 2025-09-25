import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params
    const documentId = params.id

    if (!documentId) {
      return NextResponse.json({ error: 'Document ID is required' }, { status: 400 })
    }

    // Find the document first
    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: { documentType: true }
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Delete physical file if it exists
    try {
      const fullPath = join(process.cwd(), 'uploads', document.fileName)
      if (existsSync(fullPath)) {
        await unlink(fullPath)
        console.log(`Physical file deleted: ${fullPath}`)
      }
    } catch (fileError) {
      console.warn(`Failed to delete physical file: ${fileError}`)
      // Continue with database deletion even if file deletion fails
    }

    // Delete from database
    await prisma.document.delete({
      where: { id: documentId }
    })

    console.log(`Document deleted: ${document.originalName} (${documentId})`)

    return NextResponse.json({
      success: true,
      message: 'Document deleted successfully',
      deletedDocument: {
        id: document.id,
        originalName: document.originalName,
        fileName: document.fileName
      }
    })

  } catch (error) {
    console.error('Document deletion error:', error)
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params
    const documentId = params.id

    if (!documentId) {
      return NextResponse.json({ error: 'Document ID is required' }, { status: 400 })
    }

    const document = await prisma.document.findUnique({
      where: { id: documentId },
      include: { documentType: true }
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    return NextResponse.json(document)

  } catch (error) {
    console.error('Document fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch document' }, { status: 500 })
  }
}