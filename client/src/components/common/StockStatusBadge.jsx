
import {
  CheckCircle2,
  TriangleAlert,
  PackageX
} from 'lucide-react'

const statuses = {
  in_stock: {
    label: 'In stock',
    icon: CheckCircle2,
    className: 'bg-emerald-50 text-emerald-700'
  },

  low_stock: {
    label: 'Low stock',
    icon: TriangleAlert,
    className: 'bg-amber-50 text-amber-700'
  },

  out_of_stock: {
    label: 'Out of stock',
    icon: PackageX,
    className: 'bg-red-50 text-red-700'
  }
}

const StockStatusBadge = ({ status }) => {
  const config = statuses[status]

  if (!config) {
    return (
      <span className="text-sm text-slate-400">
        Unknown
      </span>
    )
  }

  const Icon = config.icon

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        whitespace-nowrap rounded-full
        px-2.5 py-1 text-xs font-medium
        ${config.className}
      `}
    >
      <Icon size={14} />

      {config.label}
    </span>
  )
}

export default StockStatusBadge
