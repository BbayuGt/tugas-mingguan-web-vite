import { memo, useState } from 'react'

export default memo(function AdminRow({
  item,
  onApprove,
  onReject,
  onEdit,
  onDelete,
  onAiSuggest,
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftMessage, setDraftMessage] = useState(item.message)

  const rowClass =
    item.state === 'Approved'
      ? 'bg-lime-100'
      : item.state === 'Rejected'
        ? 'bg-rose-100'
        : ''

  const handleSave = async () => {
    const trimmed = draftMessage.trim()
    if (!trimmed) return
    const ok = await onEdit(item.id, trimmed)
    if (ok) {
      setIsEditing(false)
    }
  }

  return (
    <tr className={rowClass}>
      <td className="px-2 py-2">{item.id}</td>
      <td className="px-2 py-2">{item.source}</td>
      <td className="px-2 py-2 text-wrap">
        {isEditing ? (
          <input
            type="text"
            value={draftMessage}
            onChange={(e) => setDraftMessage(e.target.value)}
            className="w-full border border-gray-300 bg-white rounded px-2 py-1"
          />
        ) : (
          item.message
        )}
      </td>
      <td className="px-2 py-2">{item.state}</td>
      <td className="p-2 space-x-1 whitespace-nowrap">
        {isEditing ? (
          <>
            <button
              onClick={handleSave}
              className="rounded-full bg-indigo-200 hover:bg-indigo-300 shadow px-3 py-1.5 cursor-pointer transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => {
                setDraftMessage(item.message)
                setIsEditing(false)
              }}
              className="rounded-full bg-gray-200 hover:bg-gray-300 shadow px-3 py-1.5 cursor-pointer transition-colors"
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onApprove(item.id)}
              className="rounded-full bg-lime-200 hover:bg-lime-300 shadow px-3 py-1.5 cursor-pointer transition-colors"
            >
              Approve
            </button>
            <button
              onClick={() => onReject(item.id)}
              className="rounded-full bg-rose-200 hover:bg-rose-300 shadow px-3 py-1.5 cursor-pointer transition-colors"
            >
              Reject
            </button>
            <button
              onClick={() => {
                setDraftMessage(item.message)
                setIsEditing(true)
              }}
              className="rounded-full bg-amber-200 hover:bg-amber-300 shadow px-3 py-1.5 cursor-pointer transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(item.id)}
              className="rounded-full bg-red-200 hover:bg-red-300 shadow px-3 py-1.5 cursor-pointer transition-colors"
            >
              Delete
            </button>
            {onAiSuggest && (
              <button
                onClick={() => onAiSuggest(item)}
                className="rounded-full bg-indigo-100 hover:bg-indigo-200 text-indigo-900 shadow px-3 py-1.5 cursor-pointer transition-colors"
              >
                AI
              </button>
            )}
          </>
        )}
      </td>
    </tr>
  )
})
