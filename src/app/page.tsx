'use client'

import { useState, useEffect } from 'react'
import Navigation from '@/components/Navigation'
import DocumentCard from '@/components/DocumentCard'
import { ValidationStatus } from '@prisma/client'
import { Search, Filter, RefreshCw } from 'lucide-react'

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

export default function Home() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    fetchDocuments()
  }, [])

  const fetchDocuments = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/documents')
      const data = await response.json()
      setDocuments(data)
    } catch (error) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDocumentDelete = (documentId: string) => {
    setDocuments(prevDocuments =>
      prevDocuments.filter(doc => doc.id !== documentId)
    )
  }

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch =
      doc.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.documentType.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesFilter =
      filterStatus === 'all' ||
      doc.validationStatus === filterStatus

    return matchesSearch && matchesFilter
  })

  const getStatusCount = (status: ValidationStatus | 'all') => {
    if (status === 'all') return documents.length
    return documents.filter(doc => doc.validationStatus === status).length
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Dokumentumtár
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            AI-validált dokumentumok kezelése és nyomon követése
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-8 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Keresés dokumentum név, típus vagy feltöltő alapján..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white placeholder-gray-400 transition-colors duration-200"
                />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="text-gray-400 w-5 h-5" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white bg-white transition-colors duration-200"
                >
                  <option value="all">Összes ({getStatusCount('all')})</option>
                  <option value={ValidationStatus.PENDING}>Validáció alatt ({getStatusCount(ValidationStatus.PENDING)})</option>
                  <option value={ValidationStatus.VALIDATED}>Validált ({getStatusCount(ValidationStatus.VALIDATED)})</option>
                  <option value={ValidationStatus.INVALID}>Hibás ({getStatusCount(ValidationStatus.INVALID)})</option>
                </select>
              </div>

              <button
                onClick={fetchDocuments}
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Frissítés
              </button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm">Σ</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Összes</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{getStatusCount('all')}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                  <span className="text-yellow-600 dark:text-yellow-400 font-semibold text-sm">...</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Validáció alatt</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{getStatusCount(ValidationStatus.PENDING)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 dark:text-green-400 font-semibold text-sm">✓</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Validált</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{getStatusCount(ValidationStatus.VALIDATED)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-lg flex items-center justify-center">
                  <span className="text-red-600 dark:text-red-400 font-semibold text-sm">✗</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Hibás</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{getStatusCount(ValidationStatus.INVALID)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
            <span className="ml-2 text-lg text-gray-600 dark:text-gray-400">Dokumentumok betöltése...</span>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12">
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
                {searchTerm || filterStatus !== 'all'
                  ? 'Nincs találat a keresési feltételekkel.'
                  : 'Még nincs feltöltött dokumentum.'
                }
              </p>
              {!searchTerm && filterStatus === 'all' && (
                <p className="text-gray-500 dark:text-gray-500">
                  Kezdj el dokumentumokat feltölteni a feltöltés oldalon!
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocuments.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                onDelete={handleDocumentDelete}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}