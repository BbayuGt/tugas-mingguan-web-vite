import { memo } from 'react'
import AdminRow from './AdminRow'

export default memo(function AdminTable({
  items,
  onApprove,
  onReject,
  onEdit,
  onDelete,
  onAiSuggest,
}) {
  if (!items || items.length === 0) {
    return <p className="text-gray-500 py-4">Belum ada pesan.</p>
  }

  return (
    <table className="table w-full rounded px-2 border-collapse">
      <thead>
        <tr className="table-row table-header-group border-b">
          <th className="table-cell px-2 py-2 text-left">No</th>
          <th className="table-cell px-2 py-2 text-left">Source</th>
          <th className="table-cell px-2 py-2 text-left">Message</th>
          <th className="table-cell px-2 py-2 text-left">State</th>
          <th className="table-cell px-2 py-2 text-left">Actions</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <AdminRow
            key={item.id}
            item={item}
            onApprove={onApprove}
            onReject={onReject}
            onEdit={onEdit}
            onDelete={onDelete}
            onAiSuggest={onAiSuggest}
          />
        ))}
      </tbody>
    </table>
  )
})
