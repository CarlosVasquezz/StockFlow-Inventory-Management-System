
import {
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

const Pagination = ({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
  disabled = false
}) => {
  const firstRecord = total === 0
    ? 0
    : (page - 1) * limit + 1

  const lastRecord = Math.min(
    page * limit,
    total
  )

  return (
    <div className="flex flex-col gap-4 border-t border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">

      <p className="text-sm text-slate-500">
        Showing {firstRecord}–{lastRecord} of {total} records
      </p>

      <div className="flex flex-wrap items-center gap-3">

        <select
          aria-label="Records per page"
          value={limit}
          disabled={disabled}
          onChange={(event) =>
            onLimitChange(Number(event.target.value))
          }
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-600"
        >
          <option value={5}>5 per page</option>
          <option value={10}>10 per page</option>
          <option value={20}>20 per page</option>
          <option value={50}>50 per page</option>
        </select>

        <button
          type="button"
          aria-label="Previous page"
          disabled={disabled || page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="
            rounded-lg border border-slate-200 p-2
            text-slate-600 hover:bg-slate-50
            disabled:cursor-not-allowed disabled:opacity-40
          "
        >
          <ChevronLeft size={18} />
        </button>

        <span className="text-sm font-medium text-slate-600">
          {page} / {Math.max(1, totalPages)}
        </span>

        <button
          type="button"
          aria-label="Next page"
          disabled={disabled || page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="
            rounded-lg border border-slate-200 p-2
            text-slate-600 hover:bg-slate-50
            disabled:cursor-not-allowed disabled:opacity-40
          "
        >
          <ChevronRight size={18} />
        </button>

      </div>
    </div>
  )
}

export default Pagination
