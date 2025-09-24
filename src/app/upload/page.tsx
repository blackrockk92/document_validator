'use client'

import { useState } from 'react'
import Navigation from '@/components/Navigation'
import DocumentUploadForm from '@/components/DocumentUploadForm'
import { useRouter } from 'next/navigation'

export default function UploadPage() {
  const router = useRouter()
  const [refreshKey, setRefreshKey] = useState(0)

  const handleUploadSuccess = () => {
    setRefreshKey(prev => prev + 1)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Dokumentum feltöltése
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Tölts fel dokumentumot AI validációhoz
          </p>
        </div>

        <div className="max-w-2xl">
          <DocumentUploadForm key={refreshKey} onUploadSuccess={handleUploadSuccess} />
        </div>
      </main>
    </div>
  )
}