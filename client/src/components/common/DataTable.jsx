
import { LoaderCircle } from 'lucide-react'
import EmptyState from './EmptyState'

const DataTable = ({
  columns,
  data = [],
  loading = false,
  emptyTitle = 'No records found',
  emptyDescription = 'There are no records to display.'
}) => {
  return (
    <div
      className="overflow-x-auto"
      aria-busy={loading}
    >
      <table className="w-full text-left text-sm">

        <thead className="border-y border-slate-200 bg-slate-50">

          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`
                  whitespace-nowrap px-5 py-3
                  text-xs font-semibold uppercase
                  tracking-wide text-slate-500
                  ${column.className || ''}
                `}
              >
                {column.label}
              </th>
            ))}
          </tr>

        </thead>

        <tbody className="divide-y divide-slate-100">

          {loading ? (
            <tr>
              <td colSpan={columns.length}>

                <div
                  role="status"
                  className="flex min-h-64 items-center justify-center gap-3 text-slate-500"
                >
                  <LoaderCircle
                    size={24}
                    className="animate-spin text-emerald-600"
                  />

                  Loading records...
                </div>

              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>

                <EmptyState
                  title={emptyTitle}
                  description={emptyDescription}
                />

              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={row.id}
                className="transition-colors hover:bg-slate-50"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`
                      px-5 py-4 text-slate-600
                      ${column.className || ''}
                    `}
                  >
                    {column.render
                      ? column.render(row)
                      : row[column.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}

        </tbody>
      </table>
    </div>
  )
}

export default DataTable
