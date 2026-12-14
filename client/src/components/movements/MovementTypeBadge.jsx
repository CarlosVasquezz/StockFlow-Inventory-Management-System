import {
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal
} from 'lucide-react'

const variants = {
  IN: {
    label: 'Stock in',
    icon: ArrowDownLeft,
    className: 'bg-emerald-50 text-emerald-700'
  },

  OUT: {
    label: 'Stock out',
    icon: ArrowUpRight,
    className: 'bg-red-50 text-red-700'
  },

  ADJUSTMENT: {
    label: 'Adjustment',
    icon: SlidersHorizontal,
    className: 'bg-amber-50 text-amber-700'
  }
}

const MovementTypeBadge = ({ type }) => {
  const variant = variants[type]

  if (!variant) {
    return (
      <span className="text-sm text-slate-500">
        Unknown
      </span>
    )
  }

  const Icon = variant.icon

  return (
    <span
      className={`
        inline-flex items-center gap-1.5
        whitespace-nowrap rounded-full
        px-2.5 py-1 text-xs font-medium
        ${variant.className}
      `}
    >
      <Icon size={14} />

      {variant.label}
    </span>
  )
}

export default MovementTypeBadge