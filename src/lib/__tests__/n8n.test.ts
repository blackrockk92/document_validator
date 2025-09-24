import { n8nService, type N8NValidationRequest } from '../n8n'

// Mock fetch globally
global.fetch = jest.fn()

const mockFetch = fetch as jest.MockedFunction<typeof fetch>

interface N8NServiceConstructor {
  new (): typeof n8nService
}

describe('N8N Service', () => {
  beforeEach(() => {
    mockFetch.mockReset()
    // Reset environment variables
    delete process.env.N8N_WEBHOOK_URL
    delete process.env.N8N_WEBHOOK_SECRET
  })

  describe('isEnabled', () => {
    it('should return false when webhook URL is not configured', () => {
      expect(n8nService.isEnabled()).toBe(false)
    })

    it('should return true when webhook URL is configured', () => {
      process.env.N8N_WEBHOOK_URL = 'https://test.n8n.cloud/webhook'
      const service = new (n8nService.constructor as N8NServiceConstructor)()
      expect(service.isEnabled()).toBe(true)
    })
  })

  describe('validateWebhookSecret', () => {
    it('should return true when no secret is configured', () => {
      expect(n8nService.validateWebhookSecret('any-secret')).toBe(true)
    })

    it('should return true when secret matches', () => {
      process.env.N8N_WEBHOOK_SECRET = 'test-secret'
      const service = new (n8nService.constructor as N8NServiceConstructor)()
      expect(service.validateWebhookSecret('test-secret')).toBe(true)
    })

    it('should return false when secret does not match', () => {
      process.env.N8N_WEBHOOK_SECRET = 'test-secret'
      const service = new (n8nService.constructor as N8NServiceConstructor)()
      expect(service.validateWebhookSecret('wrong-secret')).toBe(false)
    })
  })

  describe('triggerValidation', () => {
    const mockRequest: N8NValidationRequest = {
      documentId: 'doc-123',
      fileName: 'test.pdf',
      originalName: 'test.pdf',
      filePath: '/uploads/test.pdf',
      fileSize: 1024,
      mimeType: 'application/pdf',
      documentType: 'Invoice',
      uploadedBy: 'Test User',
      callbackUrl: 'http://localhost:3000/api/documents/validate-callback'
    }

    it('should throw error when webhook URL is not configured', async () => {
      await expect(n8nService.triggerValidation(mockRequest))
        .rejects.toThrow('N8N webhook URL is not configured')
    })

    it('should make successful API call with correct data', async () => {
      process.env.N8N_WEBHOOK_URL = 'https://test.n8n.cloud/webhook'
      const service = new (n8nService.constructor as N8NServiceConstructor)()

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK'
      } as Response)

      await service.triggerValidation(mockRequest)

      expect(mockFetch).toHaveBeenCalledWith(
        'https://test.n8n.cloud/webhook',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(mockRequest)
        })
      )
    })

    it('should include Authorization header when secret is configured', async () => {
      process.env.N8N_WEBHOOK_URL = 'https://test.n8n.cloud/webhook'
      process.env.N8N_WEBHOOK_SECRET = 'test-secret'
      const service = new (n8nService.constructor as N8NServiceConstructor)()

      mockFetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK'
      } as Response)

      await service.triggerValidation(mockRequest)

      expect(mockFetch).toHaveBeenCalledWith(
        'https://test.n8n.cloud/webhook',
        expect.objectContaining({
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer test-secret'
          }
        })
      )
    })

    it('should throw error when API call fails', async () => {
      process.env.N8N_WEBHOOK_URL = 'https://test.n8n.cloud/webhook'
      const service = new (n8nService.constructor as N8NServiceConstructor)()

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error'
      } as Response)

      await expect(service.triggerValidation(mockRequest))
        .rejects.toThrow('N8N webhook failed: 500 Internal Server Error')
    })

    it('should throw error when fetch fails', async () => {
      process.env.N8N_WEBHOOK_URL = 'https://test.n8n.cloud/webhook'
      const service = new (n8nService.constructor as N8NServiceConstructor)()

      mockFetch.mockRejectedValueOnce(new Error('Network error'))

      await expect(service.triggerValidation(mockRequest))
        .rejects.toThrow('Network error')
    })
  })
})