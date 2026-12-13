const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  variant = 'emerald'
}) => {
  const variants = {
    emerald: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-600'
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        {Icon && (
          <div
            className={`rounded-lg p-3 ${
              variants[variant] || variants.emerald
            }`}
          >
            <Icon size={21} />
          </div>
        )}

      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs text-slate-400">
          {description}
        </p>
      )}

    </div>
  )
}

export default StatCard