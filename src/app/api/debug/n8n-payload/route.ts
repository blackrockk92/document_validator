import { NextRequest, NextResponse } from 'next/server'

// Debug endpoint to see what payload would be sent to N8N
export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()

    console.log('N8N Debug - Received payload:', JSON.stringify(payload, null, 2))

    // Simulate what N8N should receive
    const n8nPayload = {
      documentId: payload.documentId,
      fileName: payload.fileName,
      originalName: payload.originalName,
      filePath: payload.filePath,
      fileSize: payload.fileSize,
      mimeType: payload.mimeType,
      documentType: payload.documentType,
      uploadedBy: payload.uploadedBy,
      callbackUrl: payload.callbackUrl,
      fileContentUrl: payload.fileContentUrl
    }

    // Check for undefined values that might cause startsWith error
    const issues = []
    Object.entries(n8nPayload).forEach(([key, value]) => {
      if (value === undefined || value === null) {
        issues.push(`${key} is ${value}`)
      }
      if (typeof value === 'string' && value.trim() === '') {
        issues.push(`${key} is empty string`)
      }
    })

    return NextResponse.json({
      payload: n8nPayload,
      issues: issues,
      analysis: {
        fileContentUrlValid: typeof n8nPayload.fileContentUrl === 'string' && n8nPayload.fileContentUrl.startsWith('http'),
        callbackUrlValid: typeof n8nPayload.callbackUrl === 'string' && n8nPayload.callbackUrl.startsWith('http'),
        allFieldsPresent: issues.length === 0
      }
    })

  } catch (error) {
    console.error('Debug endpoint error:', error)
    return NextResponse.json({ error: 'Debug failed', details: error }, { status: 500 })
  }
}