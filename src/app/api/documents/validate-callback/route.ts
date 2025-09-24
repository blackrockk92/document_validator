import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { ValidationStatus } from '@prisma/client'
import { n8nService, type N8NValidationResponse } from '@/lib/n8n'

export async function POST(request: NextRequest) {
  try {
    // Verify webhook secret if configured
    const authHeader = request.headers.get('authorization')
    const providedSecret = authHeader?.replace('Bearer ', '') || ''

    if (!n8nService.validateWebhookSecret(providedSecret)) {
      return NextResponse.json({ error: 'Invalid webhook secret' }, { status: 401 })
    }

    const validationResult: N8NValidationResponse = await request.json()

    // Validate required fields
    if (!validationResult.documentId || typeof validationResult.isValid !== 'boolean') {
      return NextResponse.json({ error: 'Invalid validation result format' }, { status: 400 })
    }

    // Find the document
    const document = await prisma.document.findUnique({
      where: { id: validationResult.documentId }
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    // Update document validation status
    const updatedDocument = await prisma.document.update({
      where: { id: validationResult.documentId },
      data: {
        validationStatus: validationResult.isValid ? ValidationStatus.VALIDATED : ValidationStatus.INVALID,
        validatedAt: new Date(validationResult.validatedAt || Date.now()),
        validationNotes: validationResult.validationNotes || (
          validationResult.isValid
            ? 'Document validated successfully by N8N AI agent'
            : 'Document validation failed by N8N AI agent'
        )
      },
      include: {
        documentType: true
      }
    })

    console.log(`Document ${validationResult.documentId} validation completed: ${validationResult.isValid ? 'VALID' : 'INVALID'}`)

    return NextResponse.json({
      success: true,
      document: updatedDocument,
      message: 'Validation result processed successfully'
    })

  } catch (error) {
    console.error('Validation callback error:', error)
    return NextResponse.json({ error: 'Validation callback failed' }, { status: 500 })
  }
}