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

    let validationResult: any
    try {
      validationResult = await request.json()
    } catch (error) {
      console.error('Failed to parse JSON from N8N callback:', error)
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 })
    }

    // Debug logging
    console.log('Received validation result:', JSON.stringify(validationResult, null, 2))
    console.log('documentId:', validationResult?.documentId, typeof validationResult?.documentId)
    console.log('isValid:', validationResult?.isValid, typeof validationResult?.isValid)

    // Handle empty or malformed responses from N8N
    if (!validationResult || Object.keys(validationResult).length === 0 || (Object.keys(validationResult).length === 1 && validationResult[''] === '')) {
      console.log('Received empty or malformed validation result from N8N')
      return NextResponse.json({
        error: 'Empty or malformed validation result from N8N workflow',
        details: 'Check your N8N workflow configuration. Ensure the HttpRequest node and Extract from File node are properly configured for PDF processing.'
      }, { status: 400 })
    }

    // Validate required fields
    if (!validationResult.documentId || typeof validationResult.isValid !== 'boolean') {
      console.log('Validation failed - documentId or isValid invalid')
      console.log('Expected format: { documentId: string, isValid: boolean, validationNotes?: string, validatedAt?: string }')
      return NextResponse.json({
        error: 'Invalid validation result format',
        expected: '{ documentId: string, isValid: boolean, validationNotes?: string, validatedAt?: string }',
        received: validationResult
      }, { status: 400 })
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