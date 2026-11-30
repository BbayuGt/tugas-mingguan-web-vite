import { Link } from 'react-router-dom'

export default function AdminNav({ user, onLogout }) {
  return (
    <nav className="bg-indigo-950 px-4 py-2 flex items-center justify-between gap-4">
      <div>
        <h1 className="text-white text-lg font-bold">The shore's Administrator</h1>
      </div>
      <div className="flex items-center gap-4">
        {user && (
          <span className="text-indigo-200 text-xs sm:text-sm">
            {user.username} ({user.email})
          </span>
        )}
        <Link to="/" className="text-indigo-200 hover:text-white text-sm">
          ← Back to Shore
        </Link>
        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="text-xs sm:text-sm bg-indigo-800 hover:bg-indigo-700 text-white px-3 py-1 rounded cursor-pointer"
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  )
}
