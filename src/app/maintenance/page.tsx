'use client'

import { useState, useEffect } from 'react'
import Navigation from '@/components/Navigation'
import { Plus, Trash2, Edit2, Save, X, AlertTriangle, Users, UserPlus } from 'lucide-react'

interface DocumentType {
  id: string
  name: string
  createdAt: string
  updatedAt: string
}

interface User {
  id: string
  username: string
  role: 'ADMIN' | 'USER'
  createdAt: string
  updatedAt: string
}

export default function MaintenancePage() {
  const [activeTab, setActiveTab] = useState<'document-types' | 'users'>('document-types')
  const [documentTypes, setDocumentTypes] = useState<DocumentType[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newTypeName, setNewTypeName] = useState('')
  const [newUserForm, setNewUserForm] = useState({ username: '', password: '', role: 'USER' as 'ADMIN' | 'USER' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (activeTab === 'document-types') {
      fetchDocumentTypes()
    } else if (activeTab === 'users') {
      fetchUsers()
    }
  }, [activeTab])

  const fetchDocumentTypes = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/document-types')
      const data = await response.json()
      setDocumentTypes(data)
    } catch (error) {
      console.error('Error fetching document types:', error)
      showMessage('error', 'Hiba történt a dokumentum típusok betöltése során')
    } finally {
      setLoading(false)
    }
  }

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/users')
      const data = await response.json()
      setUsers(data)
    } catch (error) {
      console.error('Error fetching users:', error)
      showMessage('error', 'Hiba történt a felhasználók betöltése során')
    } finally {
      setLoading(false)
    }
  }

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 5000)
  }

  const handleAddType = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newTypeName.trim()) return

    try {
      const response = await fetch('/api/document-types', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newTypeName.trim() }),
      })

      if (response.ok) {
        showMessage('success', 'Dokumentum típus sikeresen létrehozva')
        setNewTypeName('')
        setShowAddForm(false)
        fetchDocumentTypes()
      } else {
        const error = await response.json()
        showMessage('error', error.error || 'Hiba történt a létrehozás során')
      }
    } catch (error) {
      showMessage('error', 'Hiba történt a létrehozás során')
    }
  }

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!newUserForm.username.trim() || !newUserForm.password.trim()) return

    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUserForm),
      })

      if (response.ok) {
        showMessage('success', 'Felhasználó sikeresen létrehozva')
        setNewUserForm({ username: '', password: '', role: 'USER' })
        setShowAddForm(false)
        fetchUsers()
      } else {
        const error = await response.json()
        showMessage('error', error.error || 'Hiba történt a létrehozás során')
      }
    } catch (error) {
      showMessage('error', 'Hiba történt a létrehozás során')
    }
  }

  const handleEdit = (type: DocumentType) => {
    setEditingId(type.id)
    setEditingName(type.name)
  }

  const handleSaveEdit = async (id: string) => {
    if (!editingName.trim()) return

    try {
      const response = await fetch(`/api/document-types`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, name: editingName.trim() }),
      })

      if (response.ok) {
        showMessage('success', 'Dokumentum típus sikeresen módosítva')
        setEditingId(null)
        setEditingName('')
        fetchDocumentTypes()
      } else {
        const error = await response.json()
        showMessage('error', error.error || 'Hiba történt a módosítás során')
      }
    } catch (error) {
      showMessage('error', 'Hiba történt a módosítás során')
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditingName('')
  }

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/document-types?id=${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        showMessage('success', 'Dokumentum típus sikeresen törölve')
        setDeleteConfirm(null)
        fetchDocumentTypes()
      } else {
        const error = await response.json()
        showMessage('error', error.error || 'Hiba történt a törlés során')
      }
    } catch (error) {
      showMessage('error', 'Hiba történt a törlés során')
    }
  }

  const handleDeleteUser = async (id: string) => {
    try {
      const response = await fetch(`/api/users?id=${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        showMessage('success', 'Felhasználó sikeresen törölve')
        setDeleteConfirm(null)
        fetchUsers()
      } else {
        const error = await response.json()
        showMessage('error', error.error || 'Hiba történt a törlés során')
      }
    } catch (error) {
      showMessage('error', 'Hiba történt a törlés során')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Karbantartás
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Rendszer beállítások és felhasználók kezelése
          </p>

          {/* Tab Navigation */}
          <div className="mt-6 border-b border-gray-200 dark:border-gray-700">
            <nav className="flex space-x-8">
              <button
                onClick={() => setActiveTab('document-types')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'document-types'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                } transition-colors duration-200`}
              >
                <Plus className="w-4 h-4 mr-2 inline" />
                Dokumentum típusok
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'users'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                } transition-colors duration-200`}
              >
                <Users className="w-4 h-4 mr-2 inline" />
                Felhasználók
              </button>
            </nav>
          </div>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-lg border ${
            message.type === 'success'
              ? 'bg-green-100 border-green-400 text-green-700 dark:bg-green-900 dark:border-green-700 dark:text-green-300'
              : 'bg-red-100 border-red-400 text-red-700 dark:bg-red-900 dark:border-red-700 dark:text-red-300'
          }`}>
            {message.text}
          </div>
        )}

        {/* Document Types Tab */}
        {activeTab === 'document-types' && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                  Dokumentum típusok
                </h2>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Új típus
                </button>
              </div>
            </div>

            <div className="p-6">
              {showAddForm && (
                <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <form onSubmit={handleAddType} className="flex gap-4">
                    <input
                      type="text"
                      value={newTypeName}
                      onChange={(e) => setNewTypeName(e.target.value)}
                      placeholder="Új dokumentum típus neve..."
                      className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white placeholder-gray-400 transition-colors duration-200"
                    />
                    <button
                      type="submit"
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                    >
                      <Save className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false)
                        setNewTypeName('')
                      }}
                      className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">Betöltés...</p>
                </div>
              ) : documentTypes.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-400">Nincs elérhető dokumentum típus.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {documentTypes.map((type) => (
                    <div
                      key={type.id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <div className="flex-1">
                        {editingId === type.id ? (
                          <input
                            type="text"
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            className="w-full px-3 py-1 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors duration-200"
                          />
                        ) : (
                          <div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                              {type.name}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              Létrehozva: {new Date(type.createdAt).toLocaleDateString('hu-HU')}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        {editingId === type.id ? (
                          <>
                            <button
                              onClick={() => handleSaveEdit(type.id)}
                              className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900 rounded-lg transition-colors duration-200"
                              title="Mentés"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200"
                              title="Mégse"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEdit(type)}
                              className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900 rounded-lg transition-colors duration-200"
                              title="Szerkesztés"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(type.id)}
                              className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors duration-200"
                              title="Törlés"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                  Felhasználók
                </h2>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Új felhasználó
                </button>
              </div>
            </div>

            <div className="p-6">
              {showAddForm && (
                <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <form onSubmit={handleAddUser} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={newUserForm.username}
                        onChange={(e) => setNewUserForm({ ...newUserForm, username: e.target.value })}
                        placeholder="Felhasználónév..."
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white placeholder-gray-400 transition-colors duration-200"
                      />
                      <input
                        type="password"
                        value={newUserForm.password}
                        onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                        placeholder="Jelszó..."
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white placeholder-gray-400 transition-colors duration-200"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <select
                        value={newUserForm.role}
                        onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value as 'ADMIN' | 'USER' })}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-colors duration-200"
                      >
                        <option value="USER">Felhasználó</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 flex-1"
                        >
                          <Save className="w-4 h-4 mr-2 inline" />
                          Mentés
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddForm(false)
                            setNewUserForm({ username: '', password: '', role: 'USER' })
                          }}
                          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </form>
                </div>
              )}

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-600 dark:text-gray-400 mt-2">Betöltés...</p>
                </div>
              ) : users.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600 dark:text-gray-400">Nincs elérhető felhasználó.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                              {user.username}
                            </h3>
                            <div className="flex items-center space-x-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                user.role === 'ADMIN'
                                  ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
                                  : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
                              }`}>
                                {user.role === 'ADMIN' ? 'Admin' : 'Felhasználó'}
                              </span>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Létrehozva: {new Date(user.createdAt).toLocaleDateString('hu-HU')}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          onClick={() => setDeleteConfirm(user.id)}
                          className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors duration-200"
                          title="Törlés"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 z-40 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full p-6">
              <div className="flex items-center mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600 mr-3" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                  {activeTab === 'document-types' ? 'Típus törlése' : 'Felhasználó törlése'}
                </h3>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {activeTab === 'document-types'
                  ? 'Biztosan törölni szeretnéd ezt a dokumentum típust? Ez a művelet visszavonhatatlan.'
                  : 'Biztosan törölni szeretnéd ezt a felhasználót? Ez a művelet visszavonhatatlan.'
                }
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg transition-colors duration-200"
                >
                  Mégse
                </button>
                <button
                  onClick={() => {
                    if (activeTab === 'document-types') {
                      handleDelete(deleteConfirm)
                    } else {
                      handleDeleteUser(deleteConfirm)
                    }
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors duration-200"
                >
                  Törlés
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}