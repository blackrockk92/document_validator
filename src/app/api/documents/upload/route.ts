import { NextRequest, NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { prisma } from '@/lib/prisma'
import { ValidationStatus } from '@prisma/client'
import { n8nService } from '@/lib/n8n'

export async function POST(request: NextRequest) {
  try {
    // Get user info from middleware headers
    const userId = request.headers.get('x-user-id')
    const username = request.headers.get('x-username')

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.formData()
    const file: File | null = data.get('file') as unknown as File
    const documentTypeId = data.get('documentTypeId') as string

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    if (!documentTypeId) {
      return NextResponse.json({ error: 'Document type is required' }, { status: 400 })
    }

    const documentType = await prisma.documentType.findUnique({
      where: { id: documentTypeId }
    })

    if (!documentType) {
      return NextResponse.json({ error: 'Invalid document type' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uploadsDir = join(process.cwd(), 'uploads')
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    const fileName = `${Date.now()}-${file.name}`
    const filePath = join(uploadsDir, fileName)

    await writeFile(filePath, buffer)

    const document = await prisma.document.create({
      data: {
        fileName,
        originalName: file.name,
        filePath: `/uploads/${fileName}`,
        fileSize: file.size,
        mimeType: file.type,
        documentTypeId,
        uploadedBy: username || 'Unknown', // Keep legacy field for compatibility
        uploadedById: userId, // New user relation
        validationStatus: ValidationStatus.PENDING
      },
      include: {
        documentType: true
      }
    })

    // Trigger n8n validation workflow
    if (n8nService.isEnabled()) {
      try {
        const callbackUrl = `${request.nextUrl.origin}/api/documents/validate-callback`

        const fileContentUrl = `${request.nextUrl.origin}/api${document.filePath}`

        const n8nPayload = {
          documentId: document.id,
          fileName: document.fileName,
          originalName: document.originalName,
          filePath: document.filePath,
          fileSize: document.fileSize,
          mimeType: document.mimeType,
          documentType: document.documentType.name,
          uploadedBy: document.uploadedBy,
          callbackUrl,
          fileContentUrl
        }

        // Debug: Send payload to debug endpoint first
        try {
          const debugResponse = await fetch(`${request.nextUrl.origin}/api/debug/n8n-payload`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(n8nPayload)
          })
          const debugResult = await debugResponse.json()
          console.log('N8N Payload Debug Result:', debugResult)

          if (debugResult.issues && debugResult.issues.length > 0) {
            console.error('N8N Payload Issues Found:', debugResult.issues)
          }
        } catch (debugError) {
          console.warn('Debug endpoint failed:', debugError)
        }

        await n8nService.triggerValidation(n8nPayload)
      } catch (error) {
        console.error('N8N validation trigger failed:', error)
        // Fallback to marking as failed validation
        await prisma.document.update({
          where: { id: document.id },
          data: {
            validationStatus: ValidationStatus.INVALID,
            validatedAt: new Date(),
            validationNotes: 'N8N validation service unavailable'
          }
        })
      }
    } else {
      console.warn('N8N service is not enabled, skipping validation')
      // Mark as validated if n8n is not configured (backward compatibility)
      await prisma.document.update({
        where: { id: document.id },
        data: {
          validationStatus: ValidationStatus.VALIDATED,
          validatedAt: new Date(),
          validationNotes: 'Auto-validated (N8N not configured)'
        }
      })
    }

    return NextResponse.json(document)
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}