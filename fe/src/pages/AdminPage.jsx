import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminNav from '../components/Admin/AdminNav'
import AdminTable from '../components/Admin/AdminTable'
import useDebounce from '../hooks/useDebounce'
import { suggestModeration } from '../api/aiApi'
import { filterMessages, paginateItems } from '../utils/messageUtils'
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
  const [searchQuery, setSearchQuery] = useState('')
  const [stateFilter, setStateFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [aiInput, setAiInput] = useState('')
  const [aiTargetId, setAiTargetId] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState(null)
  const [aiDraft, setAiDraft] = useState(null)
  const debouncedQuery = useDebounce(searchQuery, 300)
  const PAGE_SIZE = 10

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

  useEffect(() => {
    const token = getAuthToken()
    if (!token) {
      navigate('/login')
      return
    }

    let isMounted = true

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

  const handleLogout = useCallback(() => {
    clearAuthToken()
    navigate('/login')
  }, [navigate])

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

  const handleStateChange = useCallback(async (id, state) => {
    setActionError(null)
    try {
      const updated = await updateMessage(id, { state })
      setMessages((prev) =>
        prev.map((item) => (item.id === id ? updated : item)),
      )
    } catch (err) {
      setActionError(err.message)
    }
  }, [])

  const handleApprove = useCallback(
    (id) => handleStateChange(id, 'Approved'),
    [handleStateChange],
  )

  const handleReject = useCallback(
    (id) => handleStateChange(id, 'Rejected'),
    [handleStateChange],
  )

  const handleEdit = useCallback(async (id, message) => {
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
  }, [])

  const handleDelete = useCallback(async (id) => {
    setActionError(null)
    try {
      await deleteMessage(id)
      setMessages((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setActionError(err.message)
    }
  }, [])

  const runAiAnalysis = useCallback(
    async (text, targetId = null) => {
      const trimmed = text.trim()
      if (!trimmed || aiLoading) return

      setAiLoading(true)
      setAiError(null)
      setAiDraft(null)
      setAiTargetId(targetId)

      try {
        const result = await suggestModeration(trimmed)
        setAiDraft(result)
      } catch (err) {
        if (handleUnauthorized(err)) return
        setAiError(err.message || 'Gagal menghubungi layanan AI.')
      } finally {
        setAiLoading(false)
      }
    },
    [aiLoading, handleUnauthorized],
  )

  const handleAiRowSuggest = useCallback(
    (item) => {
      setAiInput(item.message)
      void runAiAnalysis(item.message, item.id)
    },
    [runAiAnalysis],
  )

  const handleConfirmAiDraft = useCallback(async () => {
    if (!aiDraft) return
    if (aiTargetId !== null) {
      await handleStateChange(aiTargetId, aiDraft.suggestedState)
      setAiDraft(null)
      setAiTargetId(null)
      return
    }

    const trimmed = aiInput.trim()
    if (!trimmed) return
    setActionError(null)
    try {
      const created = await createMessage({
        message: trimmed,
        source: '127.0.0.1',
        isAnonymous: true,
      })
      const updated =
        aiDraft.suggestedState !== created.state
          ? await updateMessage(created.id, { state: aiDraft.suggestedState })
          : created
      setMessages((prev) => [...prev, updated])
      setAiInput('')
      setAiDraft(null)
    } catch (err) {
      setActionError(err.message)
    }
  }, [aiDraft, aiTargetId, aiInput, handleStateChange])

  const filteredMessages = useMemo(
    () =>
      filterMessages(messages, {
        query: debouncedQuery,
        state: stateFilter,
      }),
    [messages, debouncedQuery, stateFilter],
  )

  const pagination = useMemo(
    () => paginateItems(filteredMessages, currentPage, PAGE_SIZE),
    [filteredMessages, currentPage],
  )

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

        <section className="border border-indigo-200 rounded-lg p-4 bg-indigo-50/50 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-indigo-950">
              AI Moderation Assistant (Draf Human-in-the-Loop)
            </h2>
            {aiTargetId !== null && (
              <span className="text-xs text-indigo-700">
                Target: Pesan #{aiTargetId}
              </span>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={aiInput}
              onChange={(e) => {
                setAiInput(e.target.value)
                if (aiTargetId !== null) setAiTargetId(null)
              }}
              placeholder="Masukkan teks pesan atau klik tombol AI pada tabel..."
              className="flex-1 border border-gray-300 bg-white rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <button
              type="button"
              disabled={aiLoading || !aiInput.trim()}
              onClick={() => void runAiAnalysis(aiInput, aiTargetId)}
              className="rounded bg-indigo-700 text-white px-4 py-2 text-sm font-medium hover:bg-indigo-800 disabled:opacity-50 cursor-pointer"
            >
              {aiLoading ? 'Menganalisa...' : 'Analisa dengan AI'}
            </button>
          </div>

          {aiError && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
              {aiError}
            </p>
          )}

          {aiDraft && (
            <div className="bg-white border border-indigo-200 rounded p-3 space-y-2 text-sm">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="font-semibold text-gray-700">Saran Status:</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-900">
                  {aiDraft.suggestedState}
                </span>
                <span className="text-gray-500">
                  Kategori: <strong>{aiDraft.category}</strong>
                </span>
                <span className="text-gray-500">
                  Confidence: <strong>{aiDraft.confidence}</strong>
                </span>
              </div>
              <p className="text-gray-700">
                <span className="font-semibold">Alasan:</span> {aiDraft.reason}
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleConfirmAiDraft()}
                  className="rounded bg-emerald-600 text-white px-3 py-1.5 text-xs font-medium hover:bg-emerald-700 cursor-pointer"
                >
                  {aiTargetId !== null
                    ? 'Konfirmasi & Terapkan Status'
                    : 'Konfirmasi & Simpan ke Database'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAiDraft(null)
                    setAiTargetId(null)
                  }}
                  className="rounded border border-gray-300 px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-100 cursor-pointer"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            placeholder="Cari pesan atau source..."
            className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
          >
            <option value="All">Semua Status</option>
            <option value="Approved">Approved</option>
            <option value="Waiting for approval">Waiting for approval</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="flex justify-center overflow-x-auto">
          {loading ? (
            <p className="text-gray-500 py-4">Memuat data dari server...</p>
          ) : loadError ? (
            <p className="text-red-500 py-4">Gagal memuat data: {loadError}</p>
          ) : (
            <AdminTable
              items={pagination.items}
              onApprove={handleApprove}
              onReject={handleReject}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAiSuggest={handleAiRowSuggest}
            />
          )}
        </div>

        {!loading && !loadError && pagination.totalItems > 0 && (
          <div className="flex items-center justify-between text-sm text-gray-600 pt-2">
            <span>
              Halaman {pagination.page} dari {pagination.totalPages} (
              {pagination.totalItems} pesan)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!pagination.hasPrev}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={!pagination.hasNext}
                onClick={() =>
                  setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
