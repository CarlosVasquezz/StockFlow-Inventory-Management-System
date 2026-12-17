
import {
  Package,
  DollarSign,
  TriangleAlert,
  Warehouse,
  Boxes,
  TrendingUp,
  Truck,
  Layers
} from 'lucide-react'

import StatCard from '../../../components/common/StatCard'

import {
  formatNumber,
  formatDashboardCurrency
} from '../../../utils/dashboard'

const DashboardOverview = ({
  summary
}) => {
  const primaryStats = [
    {
      title: 'Active products',

      value: formatNumber(
        summary.activeProducts
      ),

      description: `${formatNumber(
        summary.totalProducts
      )} registered products`,

      icon: Package,

      variant: 'blue'
    },
    {
      title: 'Inventory value',

      value: formatDashboardCurrency(
        summary.inventoryValue
      ),

      description: 'Current cost valuation',

      icon: DollarSign,

      variant: 'emerald'
    },
    {
      title: 'Stock alerts',

      value: formatNumber(
        summary.stockAlerts
      ),

      description: `${formatNumber(
        summary.lowStock
      )} low stock · ${formatNumber(
        summary.outOfStock
      )} out of stock`,

      icon: TriangleAlert,

      variant: 'amber'
    },
    {
      title: 'Active warehouses',

      value: formatNumber(
        summary.activeWarehouses
      ),

      description: 'Active storage locations',

      icon: Warehouse,

      variant: 'violet'
    }
  ]

  const secondaryStats = [
    {
      title: 'Total units',

      value: formatNumber(
        summary.totalUnits
      ),

      description: `${formatNumber(
        summary.totalInventoryRecords
      )} inventory records`,

      icon: Boxes,

      variant: 'emerald'
    },
    {
      title: 'Potential sale value',

      value: formatDashboardCurrency(
        summary.potentialSaleValue
      ),

      description: 'Estimated retail value, not revenue',

      icon: TrendingUp,

      variant: 'blue'
    },
    {
      title: 'Active suppliers',

      value: formatNumber(
        summary.activeSuppliers
      ),

      description: 'Enabled suppliers',

      icon: Truck,

      variant: 'violet'
    },
    {
      title: 'Active categories',

      value: formatNumber(
        summary.activeCategories
      ),

      description: 'Enabled product categories',

      icon: Layers,

      variant: 'amber'
    }
  ]

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryStats.map(stat => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {secondaryStats.map(stat => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}
      </div>
    </div>
  )
}

export default DashboardOverview
