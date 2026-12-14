
import {
  Pencil,
  Archive,
  RotateCcw,
  Layers
} from 'lucide-react'

import DataTable from '../../../components/common/DataTable'
import StatusBadge from '../../../components/common/StatusBadge'

const CategoryTable = ({
  categories,
  loading,
  onEdit,
  onChangeStatus
}) => {
  const columns = [
    {
      key: 'name',
      label: 'Category name',

      render: (category) => (
        <div className="flex items-center gap-3">

          <div className="shrink-0 rounded-lg bg-emerald-50 p-3">
            <Layers
              size={20}
              className="text-emerald-600"
            />
          </div>

          <div className="min-w-0">

            <p className="font-semibold text-slate-800">
              {category.name}
            </p>

            <p
              title={category.description || ''}
              className="mt-1 max-w-64 truncate text-xs text-slate-500"
            >
              {category.description || 'No description'}
            </p>

          </div>
        </div>
      )
    },

    {
      key: 'productCount',
      label: 'Products',

      render: (category) => (
        <span className="font-medium text-slate-700">
          {category.productCount}
        </span>
      )
    },

    {
      key: 'isActive',
      label: 'Status',

      render: (category) => (
        <StatusBadge active={category.isActive} />
      )
    },

    {
      key: 'createdAt',
      label: 'Created at',

      render: (category) => (
        <span className="whitespace-nowrap text-xs">
          {category.createdAt
            ? new Intl.DateTimeFormat('en-US', {
                dateStyle: 'medium'
              }).format(new Date(category.createdAt))
            : '—'}
        </span>
      )
    },

    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',

      render: (category) => (
        <div className="flex justify-end gap-1">

          <button
            type="button"
            title="Edit category"
            aria-label={`Edit ${category.name}`}
            onClick={() => onEdit(category)}
            className="
              rounded-lg p-2 text-slate-500
              hover:bg-blue-50 hover:text-blue-600
            "
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            title={
              category.isActive
                ? 'Deactivate category'
                : 'Reactivate category'
            }
            aria-label={
              `${category.isActive
                ? 'Deactivate'
                : 'Reactivate'} ${category.name}`
            }
            onClick={() => onChangeStatus(category)}
            className={`
              rounded-lg p-2 text-slate-500
              ${category.isActive
                ? 'hover:bg-red-50 hover:text-red-600'
                : 'hover:bg-emerald-50 hover:text-emerald-600'}
            `}
          >
            {category.isActive
              ? <Archive size={17} />
              : <RotateCcw size={17} />}
          </button>

        </div>
      )
    }
  ]

  return (
    <DataTable
      columns={columns}
      data={categories}
      loading={loading}
      emptyTitle="No categories found"
      emptyDescription="Try changing your search or filters, or create a new category."
    />
  )
}

export default CategoryTable
