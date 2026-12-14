
import { useState } from 'react'

import {
  Package,
  Pencil,
  Warehouse
} from 'lucide-react'

import DataTable from '../../../components/common/DataTable'

import StockStatusBadge
  from '../../../components/common/StockStatusBadge'

import StockLevel from './StockLevel'

import {
  formatCurrency,
  formatDate
} from '../../../utils/formatters'

// Product image with fallback

const ProductImage = ({ imageUrl, name }) => {
  const [failedUrl, setFailedUrl] = useState(null)

  if (imageUrl && failedUrl !== imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(imageUrl)}
        className="
          h-10 w-10 shrink-0 rounded-lg
          border border-slate-200 object-cover
        "
      />
    )
  }

  return (
    <div className="
      flex h-10 w-10 shrink-0
      items-center justify-center
      rounded-lg bg-slate-100
    ">
      <Package
        size={20}
        className="text-slate-400"
      />
    </div>
  )
}

const InventoryTable = ({
  inventory = [],
  loading = false,
  canManage = false,
  onEditMinimumStock
}) => {
  const columns = [
    {
      key: 'productName',
      label: 'Product',

      render: record => (
        <div className="flex min-w-48 items-center gap-3">
          <ProductImage
            imageUrl={record.imageUrl}
            name={record.productName}
          />

          <div className="min-w-0">
            <p className="font-medium text-slate-800">
              {record.productName}
            </p>

            <p className="text-xs text-slate-500">
              {record.sku}
            </p>

            {!record.productIsActive && (
              <span className="text-xs text-amber-600">
                Inactive product
              </span>
            )}
          </div>
        </div>
      )
    },

    {
      key: 'categoryName',
      label: 'Category'
    },

    {
      key: 'warehouseName',
      label: 'Warehouse',

      render: record => (
        <div>
          <div className="
            flex items-center gap-2
            whitespace-nowrap text-sm
          ">
            <Warehouse
              size={16}
              className="text-slate-400"
            />

            {record.warehouseName}
          </div>

          {!record.warehouseIsActive && (
            <p className="mt-1 text-xs text-amber-600">
              Inactive warehouse
            </p>
          )}
        </div>
      )
    },

    {
      key: 'quantity',
      label: 'Stock level',

      render: record => (
        <StockLevel
          quantity={record.quantity}
          minimumStock={record.minimumStock}
        />
      )
    },

    {
      key: 'stockStatus',
      label: 'Status',

      render: record => (
        <StockStatusBadge
          status={record.stockStatus}
        />
      )
    },

    {
      key: 'inventoryValue',
      label: 'Inventory value',

      render: record => (
        <div className="whitespace-nowrap">
          <p className="font-medium text-slate-800">
            {formatCurrency(record.inventoryValue)}
          </p>

          <p className="text-xs text-slate-500">
            {formatCurrency(record.costPrice)} / unit
          </p>
        </div>
      )
    },

    {
      key: 'updatedAt',
      label: 'Last updated',

      render: record => (
        <span className="whitespace-nowrap text-sm">
          {formatDate(record.updatedAt)}
        </span>
      )
    }
  ]

  // Management-only actions

  if (canManage) {
    columns.push({
      key: 'actions',
      label: 'Actions',

      render: record => (
        <button
          type="button"
          title="Update minimum stock"
          aria-label={`Update minimum stock for ${record.productName} in ${record.warehouseName}`}
          onClick={() => onEditMinimumStock(record)}
          className="
            rounded-lg p-2 text-slate-500
            transition-colors hover:bg-emerald-50
            hover:text-emerald-600
          "
        >
          <Pencil size={17} />
        </button>
      )
    })
  }

  return (
    <DataTable
      columns={columns}
      data={inventory}
      loading={loading}
      emptyTitle="No inventory records found"
      emptyDescription="
        Register a product in a warehouse
        or try changing your filters.
      "
    />
  )
}

export default InventoryTable
