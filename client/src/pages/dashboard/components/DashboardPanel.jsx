
const DashboardPanel = ({
  title,
  description,
  action,
  children,
  className = ''
}) => {
  return (
    <section
      className={`
        min-w-0
        rounded-xl
        border border-slate-200
        bg-white
        shadow-sm
        ${className}
      `}
    >
      <div
        className="
          flex flex-wrap items-start
          justify-between gap-3
          border-b border-slate-100
          px-5 py-4
        "
      >
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-sm text-slate-500">
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="shrink-0">
            {action}
          </div>
        )}
      </div>

      <div className="p-5">
        {children}
      </div>
    </section>
  )
}

export default DashboardPanel
