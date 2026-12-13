import { useAuth } from '../../hooks/useAuth'

const DashboardPage = () => {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50 p-8">

      <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">

        <span className="text-sm font-medium text-emerald-600">
          Authentication successful
        </span>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Welcome, {user?.fullName}
        </h1>

        <p className="mt-2 text-slate-500">
          You are now logged in to StockFlow.
        </p>

        <div className="mt-6 space-y-2 rounded-lg bg-slate-50 p-4">

          <p>
            <strong>User ID:</strong> {user?.id}
          </p>

          <p>
            <strong>Email:</strong> {user?.email}
          </p>

          <p>
            <strong>Role:</strong> {user?.role}
          </p>

        </div>

        <button
          onClick={logout}
          className="mt-6 rounded-lg bg-slate-900 px-5 py-3 font-medium text-white hover:bg-slate-800"
        >
          Sign out
        </button>

      </div>
    </div>
  )
}

export default DashboardPage