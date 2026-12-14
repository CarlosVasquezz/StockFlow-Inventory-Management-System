
import { useState } from 'react'

import {
  Package,
  Pencil,
  Archive,
  RotateCcw
} from 'lucide-react'

import DataTable from '../../../components/common/DataTable'
import StatusBadge from '../../../components/common/StatusBadge'

import {
  formatCurrency,
  calculateMargin,
  formatPercentage
} from '../../../utils/formatters'

function ProductImage({ product }) {
  const [failedUrl, setFailedUrl] = useState(null)

  const imageUrl = product.imageUrl

  const canDisplay =
    imageUrl && failedUrl !== imageUrl

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
      {canDisplay ? (
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailedUrl(imageUrl)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Package
          size={20}
          className="text-slate-400"
        />
      )}
    </div>
  )
}

export default function ProductTable({
  products = [],
  onEdit,
  onToggleStatus,
  canManage = true,
  isLoading = false
}) {
  const columns = [
    {
      key: 'name',
      label: 'Product',
      render: (product) => (
        <div className="flex min-w-48 items-center gap-3">
          <ProductImage product={product} />

          <div className="min-w-0">
            <p className="font-medium text-slate-900">
              {product.name}
            </p>

            <p className="text-xs text-slate-500">
              {product.sku}
            </p>

            {product.barcode && (
              <p className="text-xs text-slate-400">
                {product.barcode}
              </p>
            )}
          </div>
        </div>
      )
    },

    {
      key: 'categoryName',
      label: 'Category',
      render: (product) => (
        <div>
          <p className="text-sm text-slate-700">
            {product.categoryName}
          </p>

          {!product.categoryIsActive && (
            <p className="text-xs text-amber-600">
              Inactive category
            </p>
          )}
        </div>
      )
    },

    {
      key: 'costPrice',
      label: 'Purchase price',
      render: (product) => (
        <span className="whitespace-nowrap text-slate-600">
          {formatCurrency(product.costPrice)}
        </span>
      )
    },

    {
      key: 'salePrice',
      label: 'Selling price',
      render: (product) => (
        <span className="whitespace-nowrap font-semibold text-slate-900">
          {formatCurrency(product.salePrice)}
        </span>
      )
    },

    {
      key: 'margin',
      label: 'Margin',
      render: (product) => {
        const margin = calculateMargin(
          product.costPrice,
          product.salePrice
        )

        return (
          <span
            className={`whitespace-nowrap font-medium ${
              margin === null
                ? 'text-slate-400'
                : margin < 0
                  ? 'text-red-600'
                  : 'text-emerald-600'
            }`}
          >
            {formatPercentage(margin)}
          </span>
        )
      }
    },

    {
      key: 'isActive',
      label: 'Status',
      render: (product) => (
        <StatusBadge
          active={product.isActive}
        />
      )
    }
  ]

  if (canManage) {
    columns.push({
      key: 'actions',
      label: 'Actions',
      render: (product) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Edit product"
            aria-label={`Edit ${product.name}`}
            onClick={() => onEdit(product)}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-emerald-600"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            title={
              product.isActive
                ? 'Deactivate product'
                : 'Reactivate product'
            }
            aria-label={`${
              product.isActive
                ? 'Deactivate'
                : 'Reactivate'
            } ${product.name}`}
            onClick={() => onToggleStatus(product)}
            className={`rounded-lg p-2 transition ${
              product.isActive
                ? 'text-slate-500 hover:bg-red-50 hover:text-red-600'
                : 'text-slate-500 hover:bg-emerald-50 hover:text-emerald-600'
            }`}
          >
            {product.isActive ? (
              <Archive size={17} />
            ) : (
              <RotateCcw size={17} />
            )}
          </button>
        </div>
      )
    })
  }

  return (
    <DataTable
      columns={columns}
      data={products}
      loading={isLoading}
    />
  )
}
