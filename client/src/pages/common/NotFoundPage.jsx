import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'

const NotFoundPage = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">

      <div className="rounded-full bg-slate-100 p-6">
        <SearchX
          size={48}
          className="text-slate-400"
        />
      </div>

      <p className="mt-6 text-sm font-semibold text-slate-500">
        ERROR 404
      </p>

      <h1 className="mt-2 text-3xl font-bold text-slate-900">
        Page not found
      </h1>

      <p className="mt-3 text-sm text-slate-500">
        The page you are looking for does not exist.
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

export default NotFoundPage