
const SkeletonBlock = ({
  className = ''
}) => (
  <div
    className={`
      rounded-md
      bg-slate-200
      ${className}
    `}
  />
)

const SkeletonCard = () => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="flex items-center justify-between">
      <SkeletonBlock className="h-4 w-28" />

      <SkeletonBlock className="h-10 w-10" />
    </div>

    <SkeletonBlock className="mt-4 h-8 w-32" />

    <SkeletonBlock className="mt-3 h-3 w-40 max-w-full" />
  </div>
)

const SkeletonPanel = ({
  height = 'h-72'
}) => (
  <div className="rounded-xl border border-slate-200 bg-white p-5">
    <SkeletonBlock className="h-5 w-44 max-w-full" />

    <SkeletonBlock className="mt-2 h-3 w-56 max-w-full" />

    <SkeletonBlock
      className={`mt-6 w-full ${height}`}
    />
  </div>
)

const DashboardSkeleton = () => {
  return (
    <div
      role="status"
      aria-label="Loading dashboard analytics"
      className="
        space-y-6
        motion-safe:animate-pulse
      "
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>

      <SkeletonPanel height="h-80" />

      <div className="grid gap-6 xl:grid-cols-2">
        <SkeletonPanel />

        <SkeletonPanel />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SkeletonPanel />

        <SkeletonPanel />
      </div>

      <span className="sr-only">
        Loading dashboard data...
      </span>
    </div>
  )
}

export default DashboardSkeleton
