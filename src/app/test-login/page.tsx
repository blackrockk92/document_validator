'use client'

import { useState } from 'react'

export default function TestLoginPage() {
  const [result, setResult] = useState('')

  const testLogin = async () => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: 'admin',
          password: 'admin123'
        }),
      })

      const data = await response.json()
      setResult(`Status: ${response.status}, Data: ${JSON.stringify(data, null, 2)}`)
    } catch (error) {
      setResult(`Error: ${error}`)
    }
  }

  const testSession = async () => {
    try {
      const response = await fetch('/api/auth/session')
      const data = await response.json()
      setResult(`Session Status: ${response.status}, Data: ${JSON.stringify(data, null, 2)}`)
    } catch (error) {
      setResult(`Session Error: ${error}`)
    }
  }

  const testPrisma = async () => {
    try {
      const response = await fetch('/api/test-prisma')
      const data = await response.json()
      setResult(`Prisma Test Status: ${response.status}, Data: ${JSON.stringify(data, null, 2)}`)
    } catch (error) {
      setResult(`Prisma Test Error: ${error}`)
    }
  }

  const testLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
      })
      const data = await response.json()
      setResult(`Logout Status: ${response.status}, Data: ${JSON.stringify(data, null, 2)}`)
    } catch (error) {
      setResult(`Logout Error: ${error}`)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Login Test</h1>

        <div className="space-y-4 mb-8">
          <button
            onClick={testLogin}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Test Login (admin/admin123)
          </button>

          <button
            onClick={testSession}
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 ml-4"
          >
            Test Session
          </button>

          <button
            onClick={testPrisma}
            className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 ml-4"
          >
            Test Prisma
          </button>

          <button
            onClick={testLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 ml-4"
          >
            Test Logout
          </button>
        </div>

        {result && (
          <div className="bg-gray-100 p-4 rounded">
            <h2 className="font-bold mb-2">Result:</h2>
            <pre className="whitespace-pre-wrap">{result}</pre>
          </div>
        )}
      </div>
    </div>
  )
}