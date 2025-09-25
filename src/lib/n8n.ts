interface N8NValidationRequest {
  documentId: string
  fileName: string
  originalName: string
  filePath: string
  fileSize: number
  mimeType: string
  documentType: string
  uploadedBy: string
  callbackUrl: string
  fileContentUrl: string
}

interface N8NValidationResponse {
  documentId: string
  isValid: boolean
  validationNotes: string
  validatedAt: string
}

class N8NService {
  private webhookUrl: string
  private webhookSecret: string

  constructor() {
    this.webhookUrl = process.env.N8N_WEBHOOK_URL || ''
    this.webhookSecret = process.env.N8N_WEBHOOK_SECRET || ''

    if (!this.webhookUrl) {
      console.warn('N8N_WEBHOOK_URL is not configured. File validation will be disabled.')
    }
  }

  async triggerValidation(request: N8NValidationRequest): Promise<void> {
    if (!this.webhookUrl) {
      throw new Error('N8N webhook URL is not configured')
    }

    // Validate the request payload before sending
    const issues = []
    if (!request.documentId) issues.push('documentId is missing')
    if (!request.fileContentUrl) issues.push('fileContentUrl is missing')
    if (!request.callbackUrl) issues.push('callbackUrl is missing')
    if (request.fileContentUrl && !request.fileContentUrl.startsWith('http')) {
      issues.push(`fileContentUrl is not a valid URL: ${request.fileContentUrl}`)
    }
    if (request.callbackUrl && !request.callbackUrl.startsWith('http')) {
      issues.push(`callbackUrl is not a valid URL: ${request.callbackUrl}`)
    }

    if (issues.length > 0) {
      console.error('N8N payload validation failed:', issues)
      throw new Error(`Invalid N8N payload: ${issues.join(', ')}`)
    }

    console.log('Sending to N8N:', {
      url: this.webhookUrl,
      payload: {
        ...request,
        // Don't log sensitive data, just the structure
        documentId: request.documentId,
        fileContentUrl: request.fileContentUrl,
        callbackUrl: request.callbackUrl
      }
    })

    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.webhookSecret && { 'Authorization': `Bearer ${this.webhookSecret}` })
        },
        body: JSON.stringify(request)
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error')
        console.error(`N8N webhook failed with status ${response.status}:`, errorText)
        throw new Error(`N8N webhook failed: ${response.status} ${response.statusText} - ${errorText}`)
      }

      console.log(`N8N validation triggered successfully for document ${request.documentId}`)
    } catch (error) {
      console.error('Failed to trigger N8N validation:', error)
      throw error
    }
  }

  validateWebhookSecret(providedSecret: string): boolean {
    if (!this.webhookSecret) {
      return true // No secret configured, allow all
    }
    return providedSecret === this.webhookSecret
  }

  isEnabled(): boolean {
    return Boolean(this.webhookUrl)
  }
}

export const n8nService = new N8NService()
export type { N8NValidationRequest, N8NValidationResponse }