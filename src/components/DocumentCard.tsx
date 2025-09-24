'use client'

import { format } from 'date-fns'
import { hu } from 'date-fns/locale'
import { FileText, Clock, CheckCircle, XCircle, User, Calendar } from 'lucide-react'
import { ValidationStatus } from '@prisma/client'

interface Document {
  id: string
  fileName: string
  originalName: string
  fileSize: number
  uploadedBy: string
  uploadedAt: string
  validationStatus: ValidationStatus
  validatedAt: string | null
  validationNotes: string | null
  documentType: {
    name: string
  }
}

interface DocumentCardProps {
  document: Document
}

export default function DocumentCard({ document }: DocumentCardProps) {
  const getStatusColor = (status: ValidationStatus) => {
    switch (status) {
      case ValidationStatus.PENDING:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300'
      case ValidationStatus.VALIDATED:
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case ValidationStatus.INVALID:
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
    }
  }

  const getStatusIcon = (status: ValidationStatus) => {
    switch (status) {
      case ValidationStatus.PENDING:
        return <Clock className="w-4 h-4" />
      case ValidationStatus.VALIDATED:
        return <CheckCircle className="w-4 h-4" />
      case ValidationStatus.INVALID:
        return <XCircle className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const getStatusText = (status: ValidationStatus) => {
    switch (status) {
      case ValidationStatus.PENDING:
        return 'Validáció alatt'
      case ValidationStatus.VALIDATED:
        return 'Validált'
      case ValidationStatus.INVALID:
        return 'Hibás'
      default:
        return 'Ismeretlen'
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-lg border border-gray-200 dark:border-gray-700 p-6 transition-shadow duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center">
          <FileText className="w-8 h-8 text-blue-600 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 truncate">
              {document.originalName}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {formatFileSize(document.fileSize)}
            </p>
          </div>
        </div>
        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(document.validationStatus)}`}>
          {getStatusIcon(document.validationStatus)}
          <span className="ml-1">{getStatusText(document.validationStatus)}</span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <FileText className="w-4 h-4 mr-2" />
          <span className="font-medium">Típus:</span>
          <span className="ml-1">{document.documentType.name}</span>
        </div>

        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <User className="w-4 h-4 mr-2" />
          <span className="font-medium">Feltöltő:</span>
          <span className="ml-1">{document.uploadedBy}</span>
        </div>

        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <Calendar className="w-4 h-4 mr-2" />
          <span className="font-medium">Feltöltve:</span>
          <span className="ml-1">
            {format(new Date(document.uploadedAt), 'yyyy. MM. dd. HH:mm', { locale: hu })}
          </span>
        </div>

        {document.validationStatus !== ValidationStatus.PENDING && document.validatedAt && (
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <CheckCircle className="w-4 h-4 mr-2" />
            <span className="font-medium">Validálva:</span>
            <span className="ml-1">
              {format(new Date(document.validatedAt), 'yyyy. MM. dd. HH:mm', { locale: hu })}
            </span>
          </div>
        )}

        {document.validationNotes && (
          <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <span className="font-medium">Megjegyzés:</span> {document.validationNotes}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
          Dokumentum megtekintése
        </button>
      </div>
    </div>
  )
}