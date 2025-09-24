'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Upload, FileText, AlertCircle } from 'lucide-react'

const uploadSchema = z.object({
  file: z.any().refine((file) => file?.[0], 'File is required'),
  documentTypeId: z.string().min(1, 'Document type is required'),
  uploadedBy: z.string().min(1, 'Your name is required'),
})

type UploadForm = z.infer<typeof uploadSchema>

interface DocumentType {
  id: string
  name: string
}

interface DocumentUploadFormProps {
  onUploadSuccess?: () => void
}

export default function DocumentUploadForm({ onUploadSuccess }: DocumentUploadFormProps) {
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<UploadForm>({
    resolver: zodResolver(uploadSchema),
  })

  const selectedFile = watch('file')?.[0]

  useEffect(() => {
    fetchDocumentTypes()
  }, [])

  const fetchDocumentTypes = async () => {
    try {
      const response = await fetch('/api/document-types')
      const types = await response.json()
      setDocumentTypes(types)
    } catch (error) {
      console.error('Error fetching document types:', error)
    }
  }

  const onSubmit = async (data: UploadForm) => {
    setIsUploading(true)
    setUploadMessage(null)

    try {
      const formData = new FormData()
      formData.append('file', data.file[0])
      formData.append('documentTypeId', data.documentTypeId)
      formData.append('uploadedBy', data.uploadedBy)

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        setUploadMessage({
          type: 'success',
          message: 'Document uploaded successfully! AI validation in progress...',
        })
        reset()
        onUploadSuccess?.()
      } else {
        const error = await response.json()
        setUploadMessage({
          type: 'error',
          message: error.error || 'Upload failed',
        })
      }
    } catch (error) {
      setUploadMessage({
        type: 'error',
        message: 'Upload failed. Please try again.',
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dt = new DataTransfer()
      dt.items.add(e.dataTransfer.files[0])
      setValue('file', dt.files)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
        Dokumentum feltöltése
      </h2>

      {uploadMessage && (
        <div
          className={`mb-6 p-4 rounded-lg border ${
            uploadMessage.type === 'success'
              ? 'bg-green-100 border-green-400 text-green-700 dark:bg-green-900 dark:border-green-700 dark:text-green-300'
              : 'bg-red-100 border-red-400 text-red-700 dark:bg-red-900 dark:border-red-700 dark:text-red-300'
          }`}
        >
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {uploadMessage.message}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Feltöltő neve
          </label>
          <input
            type="text"
            {...register('uploadedBy')}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white placeholder-gray-400 transition-colors duration-200"
            placeholder="Add meg a neved..."
          />
          {errors.uploadedBy && (
            <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.uploadedBy.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Dokumentum típusa
          </label>
          <select
            {...register('documentTypeId')}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white bg-white transition-colors duration-200"
          >
            <option value="">Válassz dokumentum típust...</option>
            {documentTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
          {errors.documentTypeId && (
            <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.documentTypeId.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Dokumentum fájl
          </label>
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors duration-200 ${
              dragActive
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              {...register('file')}
              className="hidden"
              id="file-upload"
              accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="flex flex-col items-center">
                {selectedFile ? (
                  <FileText className="w-12 h-12 text-green-500 mb-2" />
                ) : (
                  <Upload className="w-12 h-12 text-gray-400 mb-2" />
                )}
                <p className="text-base text-gray-700 dark:text-gray-300 mb-1">
                  {selectedFile ? selectedFile.name : 'Kattints ide vagy húzd ide a fájlt'}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Támogatott formátumok: PDF, DOC, DOCX, TXT, JPG, PNG
                </p>
              </div>
            </label>
          </div>
          {errors.file && (
            <p className="text-sm text-red-600 dark:text-red-400 mt-1">{errors.file.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isUploading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isUploading ? 'Feltöltés...' : 'Dokumentum feltöltése'}
        </button>
      </form>
    </div>
  )
}