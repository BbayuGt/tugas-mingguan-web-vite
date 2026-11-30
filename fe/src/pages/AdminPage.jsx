import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminNav from '../components/Admin/AdminNav'
import AdminTable from '../components/Admin/AdminTable'
import {
  clearAuthToken,
  fetchCurrentUser,
  getAuthToken,
} from '../api/authApi'
import {
  createMessage,
  deleteMessage,
  fetchMessages,
  fetchStats,
  updateMessage,
} from '../api/messagesApi'

export default function AdminPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [newText, setNewText] = useState('')
  const [creating, setCreating] = useState(false)

  const handleUnauthorized = useCallback(
    (err) => {
      if (err?.status === 401) {
        clearAuthToken()
        navigate('/login')
        return true
      }
      return false
    },
    [navigate],
  )

  const refreshStats = useCallback(async () => {
    try {
      const nextStats = await fetchStats()
      setStats(nextStats)
    } catch (err) {
      handleUnauthorized(err)
    }
  }, [handleUnauthorized])

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      navigate('/login')
      return
    }

    let isMounted = true
    setLoading(true)

    Promise.all([fetchCurrentUser(), fetchStats(), fetchMessages()])
      .then(([currentUser, statsData, messagesData]) => {
        if (!isMounted) return
        setUser(currentUser)
        setStats(statsData)
        setMessages(messagesData)
        setLoading(false)
      })
      .catch((err) => {
        if (!isMounted) return
        if (handleUnauthorized(err)) return
        setLoadError(err.message)
        setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [navigate, handleUnauthorized])

  const handleLogout = () => {
    clearAuthToken()
    navigate('/login')
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newText.trim() || creating) return

    setCreating(true)
    setActionError(null)
    try {
      const created = await createMessage({
        message: newText.trim(),
        source: '127.0.0.1',
        isAnonymous: true,
      })
      setMessages((prev) => [...prev, created])
      setNewText('')
    } catch (err) {
      setActionError(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleStateChange = async (id, state) => {
    setActionError(null)
    try {
      const updated = await updateMessage(id, { state })
      setMessages((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      )
    } catch (err) {
      setActionError(err.message)
    }
  }

  const handleEdit = async (id, message) => {
    setActionError(null)
    try {
      const updated = await updateMessage(id, { message })
      setMessages((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      )
      return true
    } catch (err) {
      setActionError(err.message)
      return false
    }
  }

  const handleDelete = async (id) => {
    setActionError(null)
    try {
      await deleteMessage(id)
      setMessages((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <AdminNav user={user} onLogout={handleLogout} />
      <main className="max-w-5xl mx-auto p-4 space-y-4">
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="border border-gray-200 rounded-lg p-3 bg-slate-50">
              <p className="text-gray-500">Total</p>
              <p className="text-xl font-bold text-indigo-950">{stats.total}</p>
            </div>
            <div className="border border-emerald-200 rounded-lg p-3 bg-emerald-50">
              <p className="text-emerald-700">Approved</p>
              <p className="text-xl font-bold text-emerald-900">{stats.byState?.Approved ?? 0}</p>
            </div>
            <div className="border border-amber-200 rounded-lg p-3 bg-amber-50">
              <p className="text-amber-700">Waiting</p>
              <p className="text-xl font-bold text-amber-900">
                {stats.byState?.['Waiting for approval'] ?? 0}
              </p>
            </div>
            <div className="border border-rose-200 rounded-lg p-3 bg-rose-50">
              <p className="text-rose-700">Rejected</p>
              <p className="text-xl font-bold text-rose-900">{stats.byState?.Rejected ?? 0}</p>
            </div>
          </div>
        )}
        <form onSubmit={handleCreate} className="flex gap-2">
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="Tambah pesan baru..."
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <button
            type="submit"
            disabled={creating}
            className="rounded bg-indigo-950 text-white px-4 py-2 hover:bg-indigo-800 disabled:opacity-50 cursor-pointer"
          >
            {creating ? 'Menambah...' : 'Tambah Pesan'}
          </button>
        </form>

        {actionError && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
            {actionError}
          </p>
        )}

        <div className="flex justify-center overflow-x-auto">
          {loading ? (
            <p className="text-gray-500 py-4">Memuat data dari server...</p>
          ) : loadError ? (
            <p className="text-red-500 py-4">Gagal memuat data: {loadError}</p>
          ) : (
            <AdminTable
              items={messages}
              onApprove={(id) => handleStateChange(id, 'Approved')}
              onReject={(id) => handleStateChange(id, 'Rejected')}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </div>
      </main>
    </div>
  )
}
