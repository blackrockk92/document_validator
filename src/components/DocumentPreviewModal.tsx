'use client'

import { useState, useEffect } from 'react'
import { X, Download, FileText, Image, FileIcon } from 'lucide-react'

interface Document {
  id: string
  fileName: string
  originalName: string
  filePath: string
  fileSize: number
  mimeType: string
  uploadedBy: string
  uploadedAt: string
  documentType: {
    name: string
  }
}

interface DocumentPreviewModalProps {
  document: Document
  isOpen: boolean
  onClose: () => void
}

export default function DocumentPreviewModal({ document, isOpen, onClose }: DocumentPreviewModalProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) {
      setLoading(true)
      setError(null)
    }
  }, [isOpen])

  if (!isOpen) return null

  const fileUrl = `/api${document.filePath}`

  const isPdf = document.mimeType === 'application/pdf'
  const isImage = document.mimeType.startsWith('image/')
  const isText = document.mimeType.startsWith('text/')

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = fileUrl
    link.download = document.originalName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const renderPreview = () => {
    if (isPdf) {
      return (
        <div className="w-full h-full">
          <iframe
            src={`${fileUrl}#toolbar=1&navpanes=0&scrollbar=1`}
            className="w-full h-full border-0"
            onLoad={() => setLoading(false)}
            onError={() => {
              setError('PDF betöltése sikertelen')
              setLoading(false)
            }}
          />
        </div>
      )
    }

    if (isImage) {
      return (
        <div className="flex items-center justify-center h-full bg-gray-50 dark:bg-gray-900">
          <img
            src={fileUrl}
            alt={document.originalName}
            className="max-w-full max-h-full object-contain"
            onLoad={() => setLoading(false)}
            onError={() => {
              setError('Kép betöltése sikertelen')
              setLoading(false)
            }}
          />
        </div>
      )
    }

    if (isText) {
      return (
        <div className="w-full h-full overflow-auto bg-white dark:bg-gray-800">
          <iframe
            src={fileUrl}
            className="w-full h-full border-0"
            onLoad={() => setLoading(false)}
            onError={() => {
              setError('Szöveg fájl betöltése sikertelen')
              setLoading(false)
            }}
          />
        </div>
      )
    }

    // Unsupported file type
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400">
        <FileIcon className="w-16 h-16 mb-4" />
        <p className="text-lg font-medium mb-2">Előnézet nem támogatott</p>
        <p className="text-sm mb-4">Ez a fájl típus nem jeleníthető meg előnézetben.</p>
        <button
          onClick={handleDownload}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center"
        >
          <Download className="w-4 h-4 mr-2" />
          Letöltés
        </button>
      </div>
    )
  }

  const getFileIcon = () => {
    if (isPdf) return <FileText className="w-5 h-5" />
    if (isImage) return <Image className="w-5 h-5" />
    return <FileIcon className="w-5 h-5" />
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-6xl h-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            {getFileIcon()}
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
                {document.originalName}
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {document.documentType.name}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleDownload}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg transition-colors duration-200 flex items-center text-sm"
              title="Letöltés"
            >
              <Download className="w-4 h-4 mr-1" />
              Letöltés
            </button>
            <button
              onClick={onClose}
              className="bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-200 p-2 rounded-lg transition-colors duration-200"
              title="Bezárás"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 relative overflow-hidden">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 dark:text-gray-400">Betöltés...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
              <div className="text-center text-red-600 dark:text-red-400">
                <FileIcon className="w-16 h-16 mx-auto mb-4" />
                <p className="text-lg font-medium mb-2">Hiba történt</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          <div className={`w-full h-full ${(loading || error) ? 'invisible' : 'visible'}`}>
            {renderPreview()}
          </div>
        </div>
      </div>
    </div>
  )
}