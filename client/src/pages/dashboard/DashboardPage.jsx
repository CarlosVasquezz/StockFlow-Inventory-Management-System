
import {
  Package,
  DollarSign,
  TriangleAlert,
  Warehouse,
  ArrowLeftRight
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'

const DashboardPage = () => {
  const { user } = useAuth()

  const firstName = user?.fullName
    ?.trim()
    .split(/\s+/)[0]

  const stats = [
    {
      title: 'Total products',
      value: '—',
      description: 'Registered products',
      icon: Package,
      variant: 'emerald'
    },
    {
      title: 'Inventory value',
      value: '—',
      description: 'Total stock valuation',
      icon: DollarSign,
      variant: 'blue'
    },
    {
      title: 'Low stock',
      value: '—',
      description: 'Products requiring attention',
      icon: TriangleAlert,
      variant: 'amber'
    },
    {
      title: 'Warehouses',
      value: '—',
      description: 'Active locations',
      icon: Warehouse,
      variant: 'violet'
    }
  ]

  return (
    <div>

      <PageHeader
        title={`Welcome back, ${firstName || 'User'}`}
        description="Here is an overview of your inventory."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}

      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Stock movements */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">

          <h2 className="font-semibold text-slate-900">
            Stock movements
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Inventory entries and exits.
          </p>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">

            <div className="rounded-full bg-slate-100 p-4">
              <ArrowLeftRight
                size={28}
                className="text-slate-400"
              />
            </div>

            <p className="mt-4 text-sm font-medium text-slate-600">
              Statistics not available yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Inventory analytics will be connected later.
            </p>

          </div>

        </section>

        {/* Low stock alerts */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <h2 className="font-semibold text-slate-900">
            Low stock alerts
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Products below minimum stock.
          </p>

          <div className="flex min-h-64 flex-col items-center justify-center text-center">

            <div className="rounded-full bg-amber-50 p-4">
              <TriangleAlert
                size={28}
                className="text-amber-500"
              />
            </div>

            <p className="mt-4 text-sm font-medium text-slate-600">
              Stock alerts unavailable
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Connect the inventory module to view alerts.
            </p>

          </div>

        </section>

      </div>

    </div>
  )
}

export default DashboardPage
