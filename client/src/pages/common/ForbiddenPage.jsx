import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'

const ForbiddenPage = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">

      <div className="rounded-full bg-red-50 p-6">
        <ShieldAlert
          size={48}
          className="text-red-500"
        />
      </div>

      <p className="mt-6 text-sm font-semibold text-red-500">
        ERROR 403
      </p>

      <h1 className="mt-2 text-3xl font-bold text-slate-900">
        Access denied
      </h1>

      <p className="mt-3 max-w-md text-sm text-slate-500">
        You do not have permission to access this resource.
        Contact your administrator if you need assistance.
      </p>

      <Link
        to="/dashboard"
        className="mt-6 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
      >
        Back to dashboard
      </Link>

    </div>
  )
}

export default ForbiddenPage