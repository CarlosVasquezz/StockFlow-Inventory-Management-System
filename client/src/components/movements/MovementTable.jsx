import {
  Eye,
  Package,
  ArrowRight
} from 'lucide-react'

import DataTable from '../common/DataTable'
import MovementTypeBadge from './MovementTypeBadge'

import {
  formatQuantity,
  formatSignedQuantity,
  formatMovementDate
} from '../../utils/movement'

const MovementTable = ({
  movements = [],
  loading = false,
  onView
}) => {
  const columns = [
    {
      key: 'product',
      label: 'Product',
      render: movement => (
        <div className="flex items-center gap-3">

          <div className="rounded-lg bg-slate-100 p-2">
            <Package
              size={20}
              className="text-slate-500"
            />
          </div>

          <div>
            <p className="font-medium text-slate-800">
              {movement.productName}
            </p>

            <p className="text-xs text-slate-500">
              {movement.sku}
            </p>
          </div>

        </div>
      )
    },

    {
      key: 'warehouseName',
      label: 'Warehouse'
    },

    {
      key: 'movementType',
      label: 'Type',
      render: movement => (
        <MovementTypeBadge
          type={movement.movementType}
        />
      )
    },

    {
      key: 'quantity',
      label: 'Quantity',
      render: movement => (
        <span
          className={`font-semibold ${
            movement.quantity > 0
              ? 'text-emerald-600'
              : 'text-red-600'
          }`}
        >
          {formatSignedQuantity(movement.quantity)}
        </span>
      )
    },

    {
      key: 'stock',
      label: 'Stock variation',
      render: movement => (
        <div className="flex items-center gap-2 whitespace-nowrap">

          <span className="text-slate-500">
            {formatQuantity(movement.previousStock)}
          </span>

          <ArrowRight
            size={14}
            className="text-slate-400"
          />

          <span className="font-medium">
            {formatQuantity(movement.newStock)}
          </span>

        </div>
      )
    },

    {
      key: 'reference',
      label: 'Reference',
      render: movement => movement.reference || '—'
    },

    {
      key: 'userName',
      label: 'Performed by'
    },

    {
      key: 'createdAt',
      label: 'Date',
      render: movement => (
        <span className="whitespace-nowrap text-sm">
          {formatMovementDate(movement.createdAt)}
        </span>
      )
    },

    {
      key: 'actions',
      label: 'Actions',
      render: movement => (
        <button
          type="button"
          title="View movement details"
          aria-label={`View movement ${movement.id}`}
          onClick={() => onView(movement.id)}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-emerald-600"
        >
          <Eye size={18} />
        </button>
      )
    }
  ]

  return (
    <DataTable
      columns={columns}
      data={movements}
      loading={loading}
      emptyTitle="No stock movements found"
      emptyDescription="Register a movement or change your search filters."
    />
  )
}

export default MovementTable