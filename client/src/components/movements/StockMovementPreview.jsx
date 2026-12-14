import {
  ArrowRight,
  TriangleAlert
} from 'lucide-react'

import {
  calculateStockPreview,
  formatQuantity,
  formatSignedQuantity
} from '../../utils/movement'

const StockMovementPreview = ({
  currentStock,
  movementType,
  quantity
}) => {
  const preview = calculateStockPreview(
    currentStock,
    movementType,
    quantity
  )

  const variationColor =
    preview.variation < 0
      ? 'text-red-600'
      : 'text-emerald-600'

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

      <p className="mb-4 text-sm font-medium text-slate-700">
        Stock preview
      </p>

      <div className="flex items-center justify-between gap-2">

        <div className="flex-1 text-center">
          <p className="text-xs text-slate-500">
            Current stock
          </p>

          <p className="mt-1 text-xl font-semibold text-slate-800">
            {formatQuantity(currentStock)}
          </p>
        </div>

        <ArrowRight
          size={18}
          className="shrink-0 text-slate-400"
        />

        <div className="flex-1 text-center">
          <p className="text-xs text-slate-500">
            Variation
          </p>

          <p className={`mt-1 text-xl font-semibold ${variationColor}`}>
            {preview.valid
              ? formatSignedQuantity(preview.variation)
              : '—'}
          </p>
        </div>

        <ArrowRight
          size={18}
          className="shrink-0 text-slate-400"
        />

        <div className="flex-1 text-center">
          <p className="text-xs text-slate-500">
            New stock
          </p>

          <p className="mt-1 text-xl font-semibold text-slate-800">
            {preview.valid
              ? formatQuantity(preview.newStock)
              : '—'}
          </p>
        </div>

      </div>

      {!preview.valid && quantity !== '' && (
        <div className="mt-4 flex items-center gap-2 text-sm text-red-600">

          <TriangleAlert size={16} />

          {preview.message}

        </div>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Estimated result. Final stock is calculated by the server.
      </p>

    </div>
  )
}

export default StockMovementPreview