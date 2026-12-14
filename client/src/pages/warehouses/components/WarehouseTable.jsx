
import {
  Warehouse,
  MapPin,
  Pencil,
  Archive,
  RotateCcw,
  LockKeyhole
} from 'lucide-react'

import DataTable from '../../../components/common/DataTable'

import StatusBadge from '../../../components/common/StatusBadge'

const numberFormatter = new Intl.NumberFormat(
  'en-US'
)

const dateFormatter = new Intl.DateTimeFormat(
  'en-US',
  {
    dateStyle: 'medium'
  }
)

const formatDate = (value) => {
  if (!value) return '—'

  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? '—'
    : dateFormatter.format(date)
}

const WarehouseTable = ({
  warehouses = [],
  loading = false,
  onEdit,
  onChangeStatus
}) => {
  const columns = [
    {
      key: 'name',
      label: 'Warehouse',
      render: (warehouse) => (
        <div
          className="
            flex min-w-52 items-center gap-3
          "
        >
          <div
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl bg-emerald-50
              text-emerald-600
            "
          >
            <Warehouse size={21} />
          </div>

          <div className="min-w-0">
            <p
              className="
                font-medium text-slate-800
              "
            >
              {warehouse.name}
            </p>

            <p
              title={warehouse.description || ''}
              className="
                max-w-56 truncate text-xs
                text-slate-500
              "
            >
              {
                warehouse.description ||
                'No description'
              }
            </p>
          </div>
        </div>
      )
    },

    {
      key: 'location',
      label: 'Location',
      render: (warehouse) => (
        <div
          className="
            flex min-w-36 items-center
            gap-2 text-sm text-slate-600
          "
        >
          <MapPin
            size={16}
            className="shrink-0 text-slate-400"
          />

          <span>
            {
              warehouse.location ||
              'Not specified'
            }
          </span>
        </div>
      )
    },

    {
      key: 'productCount',
      label: 'Products',
      render: (warehouse) => (
        <span
          className="
            font-medium tabular-nums
            text-slate-700
          "
        >
          {
            numberFormatter.format(
              warehouse.productCount
            )
          }
        </span>
      )
    },

    {
      key: 'totalUnits',
      label: 'Stock units',
      render: (warehouse) => (
        <span
          className={`
            inline-flex rounded-md px-2.5 py-1
            text-sm font-medium tabular-nums
            ${
              warehouse.totalUnits > 0
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-500'
            }
          `}
        >
          {
            numberFormatter.format(
              warehouse.totalUnits
            )
          }
        </span>
      )
    },

    {
      key: 'isActive',
      label: 'Status',
      render: (warehouse) => (
        <StatusBadge
          active={warehouse.isActive}
        />
      )
    },

    {
      key: 'createdAt',
      label: 'Created',
      render: (warehouse) => (
        <span
          className="
            whitespace-nowrap text-sm
            text-slate-500
          "
        >
          {formatDate(warehouse.createdAt)}
        </span>
      )
    },

    {
      key: 'actions',
      label: 'Actions',
      render: (warehouse) => {
        const hasStock =
          warehouse.isActive &&
          warehouse.totalUnits > 0

        return (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(warehouse)}
              title="Edit warehouse"
              aria-label={
                `Edit ${warehouse.name}`
              }
              className="
                rounded-lg p-2 text-slate-500
                transition hover:bg-slate-100
                hover:text-emerald-600
              "
            >
              <Pencil size={17} />
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeStatus(warehouse)
              }
              title={
                hasStock
                  ? 'Warehouse contains stock'
                  : warehouse.isActive
                    ? 'Deactivate warehouse'
                    : 'Reactivate warehouse'
              }
              aria-label={
                hasStock
                  ? `View stock restriction for ${warehouse.name}`
                  : warehouse.isActive
                    ? `Deactivate ${warehouse.name}`
                    : `Reactivate ${warehouse.name}`
              }
              className={`
                rounded-lg p-2 transition
                ${
                  hasStock
                    ? 'text-amber-500 hover:bg-amber-50'
                    : warehouse.isActive
                      ? 'text-slate-500 hover:bg-red-50 hover:text-red-600'
                      : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'
                }
              `}
            >
              {
                hasStock
                  ? <LockKeyhole size={17} />
                  : warehouse.isActive
                    ? <Archive size={17} />
                    : <RotateCcw size={17} />
              }
            </button>
          </div>
        )
      }
    }
  ]

  return (
    <DataTable
      columns={columns}
      data={warehouses}
      loading={loading}
      emptyTitle="No warehouses found"
      emptyDescription="
        Try changing your filters or
        create a new warehouse.
      "
    />
  )
}

export default WarehouseTable
