
const StockLevel = ({
  quantity,
  minimumStock
}) => {
  const reference = Math.max(
    minimumStock * 2,
    1
  )

  const percentage = Math.min(
    (quantity / reference) * 100,
    100
  )

  const color =
    quantity === 0
      ? 'bg-red-500'
      : quantity <= minimumStock
        ? 'bg-amber-500'
        : 'bg-emerald-500'

  return (
    <div className="min-w-24 space-y-1.5">

      <div className="flex items-baseline gap-1">
        <span className="font-semibold text-slate-900">
          {quantity.toLocaleString('en-US')}
        </span>

        <span className="text-xs text-slate-400">
          units
        </span>
      </div>

      <div
        className="
          h-1.5 w-24 overflow-hidden
          rounded-full bg-slate-100
        "
        role="meter"
        aria-label="Relative stock level"
        aria-valuemin={0}
        aria-valuemax={reference}
        aria-valuenow={Math.min(quantity, reference)}
        aria-valuetext={`${quantity} units, minimum ${minimumStock}`}
      >
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <p className="text-xs text-slate-500">
        Min: {minimumStock.toLocaleString('en-US')}
      </p>

    </div>
  )
}

export default StockLevel
