
import { useState } from 'react'
import { Info } from 'lucide-react'

import Button from '../../../components/common/Button'

import StockStatusBadge
  from '../../../components/common/StockStatusBadge'

const MinimumStockForm = ({
  inventory,
  onSubmit,
  onCancel,
  loading = false,
  serverError = ''
}) => {
  const [minimumStock, setMinimumStock] = useState(
    String(inventory.minimumStock)
  )

  const [error, setError] = useState('')

  const validMinimum =
    /^\d+$/.test(minimumStock) &&
    Number(minimumStock) <= 2147483647

  const resultingStatus =
    inventory.quantity === 0
      ? 'out_of_stock'
      : inventory.quantity <= Number(minimumStock)
        ? 'low_stock'
        : 'in_stock'

  const handleSubmit = async event => {
    event.preventDefault()

    if (loading) return

    if (!validMinimum) {
      setError(
        'Enter a valid non-negative integer'
      )

      return
    }

    await onSubmit(Number(minimumStock))
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      {serverError && (
        <div className="
          rounded-lg border border-red-200
          bg-red-50 p-3 text-sm text-red-700
        ">
          {serverError}
        </div>
      )}

      {/* Read-only inventory information */}

      <div className="
        space-y-3 rounded-xl
        border border-slate-200
        bg-slate-50 p-4
      ">
        <div>
          <p className="font-semibold text-slate-800">
            {inventory.productName}
          </p>

          <p className="text-sm text-slate-500">
            {inventory.sku}
          </p>

          <p className="mt-1 text-sm text-slate-600">
            {inventory.warehouseName}
          </p>
        </div>

        <div className="
          grid grid-cols-2 gap-4
          border-t border-slate-200 pt-3
        ">
          <div>
            <p className="text-xs text-slate-500">
              Current stock
            </p>

            <p className="text-2xl font-semibold">
              {inventory.quantity}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Previous minimum
            </p>

            <p className="text-2xl font-semibold">
              {inventory.minimumStock}
            </p>
          </div>
        </div>
      </div>

      {/* Minimum stock input */}

      <div className="space-y-2">
        <label
          htmlFor="new-minimum-stock"
          className="text-sm font-medium text-slate-700"
        >
          New minimum stock *
        </label>

        <input
          id="new-minimum-stock"
          type="number"
          min="0"
          max="2147483647"
          step="1"
          value={minimumStock}
          disabled={loading}
          onChange={event => {
            setMinimumStock(event.target.value)
            setError('')
          }}
          className="
            w-full rounded-lg border
            border-slate-200 px-3 py-2.5
            text-sm outline-none
            focus:border-emerald-500
            focus:ring-2 focus:ring-emerald-100
          "
        />

        {error && (
          <p className="text-xs text-red-600">
            {error}
          </p>
        )}
      </div>

      {/* Dynamic status preview */}

      {validMinimum && (
        <div className="
          flex items-center justify-between
          rounded-lg border border-slate-200 p-3
        ">
          <span className="text-sm text-slate-600">
            Resulting stock status
          </span>

          <StockStatusBadge status={resultingStatus} />
        </div>
      )}

      <div className="
        flex items-start gap-2
        rounded-lg bg-blue-50 p-3
        text-xs text-blue-700
      ">
        <Info size={17} className="shrink-0" />

        This operation does not modify current
        stock quantities.
      </div>

      {/* Actions */}

      <div className="
        flex justify-end gap-3
        border-t border-slate-100 pt-4
      ">
        <Button
          variant="secondary"
          disabled={loading}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={loading}
          disabled={
            !validMinimum ||
            Number(minimumStock) === inventory.minimumStock
          }
        >
          Save changes
        </Button>
      </div>
    </form>
  )
}

export default MinimumStockForm
