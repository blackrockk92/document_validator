import { NextRequest } from 'next/server'
import { DELETE } from '../[id]/route'
import { prisma } from '@/lib/prisma'
import * as fs from 'fs/promises'
import { existsSync } from 'fs'

// Mock dependencies
jest.mock('@/lib/prisma', () => ({
  prisma: {
    document: {
      findUnique: jest.fn(),
      delete: jest.fn(),
    },
  },
}))

jest.mock('fs/promises', () => ({
  unlink: jest.fn(),
}))

jest.mock('fs', () => ({
  existsSync: jest.fn(),
}))

const mockPrisma = prisma as jest.Mocked<typeof prisma>
const mockUnlink = fs.unlink as jest.MockedFunction<typeof fs.unlink>
const mockExistsSync = existsSync as jest.MockedFunction<typeof existsSync>

describe('/api/documents/[id] DELETE', () => {
  const mockDocument = {
    id: 'doc-123',
    fileName: '1234567890-test.pdf',
    originalName: 'test.pdf',
    filePath: '/uploads/1234567890-test.pdf',
    fileSize: 1024,
    mimeType: 'application/pdf',
    documentTypeId: 'type-123',
    uploadedBy: 'Test User',
    validationStatus: 'VALIDATED' as const,
    uploadedAt: new Date(),
    validatedAt: new Date(),
    validationNotes: 'Test notes',
    createdAt: new Date(),
    updatedAt: new Date(),
    documentType: {
      id: 'type-123',
      name: 'Invoice',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  }

  beforeEach(() => {
    jest.resetAllMocks()
  })

  it('should successfully delete document and file', async () => {
    // Mock document exists
    mockPrisma.document.findUnique.mockResolvedValue(mockDocument)
    mockExistsSync.mockReturnValue(true)
    mockUnlink.mockResolvedValue(undefined)
    mockPrisma.document.delete.mockResolvedValue(mockDocument)

    const request = new NextRequest('http://localhost/api/documents/doc-123', {
      method: 'DELETE',
    })

    const response = await DELETE(request, { params: { id: 'doc-123' } })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.message).toBe('Document deleted successfully')
    expect(data.deletedDocument.id).toBe('doc-123')

    expect(mockPrisma.document.findUnique).toHaveBeenCalledWith({
      where: { id: 'doc-123' },
      include: { documentType: true },
    })
    expect(mockExistsSync).toHaveBeenCalled()
    expect(mockUnlink).toHaveBeenCalled()
    expect(mockPrisma.document.delete).toHaveBeenCalledWith({
      where: { id: 'doc-123' },
    })
  })

  it('should return 404 when document not found', async () => {
    mockPrisma.document.findUnique.mockResolvedValue(null)

    const request = new NextRequest('http://localhost/api/documents/nonexistent', {
      method: 'DELETE',
    })

    const response = await DELETE(request, { params: { id: 'nonexistent' } })
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.error).toBe('Document not found')
  })

  it('should return 400 when document ID is missing', async () => {
    const request = new NextRequest('http://localhost/api/documents/', {
      method: 'DELETE',
    })

    const response = await DELETE(request, { params: { id: '' } })
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Document ID is required')
  })

  it('should continue deletion even if physical file deletion fails', async () => {
    mockPrisma.document.findUnique.mockResolvedValue(mockDocument)
    mockExistsSync.mockReturnValue(true)
    mockUnlink.mockRejectedValue(new Error('File deletion failed'))
    mockPrisma.document.delete.mockResolvedValue(mockDocument)

    const request = new NextRequest('http://localhost/api/documents/doc-123', {
      method: 'DELETE',
    })

    const response = await DELETE(request, { params: { id: 'doc-123' } })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(mockPrisma.document.delete).toHaveBeenCalled()
  })

  it('should handle database deletion errors', async () => {
    mockPrisma.document.findUnique.mockResolvedValue(mockDocument)
    mockExistsSync.mockReturnValue(false)
    mockPrisma.document.delete.mockRejectedValue(new Error('Database error'))

    const request = new NextRequest('http://localhost/api/documents/doc-123', {
      method: 'DELETE',
    })

    const response = await DELETE(request, { params: { id: 'doc-123' } })
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Failed to delete document')
  })

  it('should not delete file when it does not exist', async () => {
    mockPrisma.document.findUnique.mockResolvedValue(mockDocument)
    mockExistsSync.mockReturnValue(false)
    mockPrisma.document.delete.mockResolvedValue(mockDocument)

    const request = new NextRequest('http://localhost/api/documents/doc-123', {
      method: 'DELETE',
    })

    const response = await DELETE(request, { params: { id: 'doc-123' } })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(mockUnlink).not.toHaveBeenCalled()
    expect(mockPrisma.document.delete).toHaveBeenCalled()
  })
})