import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser, registerUser, setAuthToken } from '../api/authApi'

export default function AuthPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      if (mode === 'register') {
        await registerUser({
          username: username.trim(),
          email: email.trim(),
          password,
        })
        setSuccess('Registrasi berhasil! Silakan login dengan akun baru Anda.')
        setMode('login')
        setPassword('')
      } else {
        const res = await loginUser({
          email: email.trim(),
          password,
        })
        setAuthToken(res.accessToken)
        navigate('/admin')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-gray-900">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-indigo-950">
            {mode === 'login' ? 'Login Admin — The Shore' : 'Register Admin — The Shore'}
          </h1>
          <Link to="/" className="text-sm text-indigo-700 hover:underline">
            ← Beranda
          </Link>
        </div>

        <div className="flex rounded-lg bg-gray-100 p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => {
              setMode('login')
              setError(null)
            }}
            className={`flex-1 py-1.5 rounded-md cursor-pointer ${
              mode === 'login' ? 'bg-white shadow-sm text-indigo-950' : 'text-gray-600'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register')
              setError(null)
              setSuccess(null)
            }}
            className={`flex-1 py-1.5 rounded-md cursor-pointer ${
              mode === 'register' ? 'bg-white shadow-sm text-indigo-950' : 'text-gray-600'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
            {error}
          </p>
        )}
        {success && (
          <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-3 py-2">
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@theshore.local"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={mode === 'register' ? 6 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-indigo-950 text-white py-2 font-medium hover:bg-indigo-800 disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? 'Memproses...'
              : mode === 'login'
                ? 'Masuk ke Dashboard'
                : 'Daftar Akun'}
          </button>
        </form>
      </div>
    </div>
  )
}
