
import {
  useMemo,
  useState
} from 'react'

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import {
  ChartPie
} from 'lucide-react'

import DashboardPanel from './DashboardPanel'

import EmptyState from '../../../components/common/EmptyState'

import {
  prepareCategoryData,
  formatDashboardCurrency,
  formatCompactCurrency,
  formatNumber
} from '../../../utils/dashboard'

const CategoryTooltip = ({
  active,
  payload
}) => {
  if (!active || !payload?.length) {
    return null
  }

  const category = payload[0].payload

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
      <p className="text-sm font-semibold text-slate-900">
        {category.name}
      </p>

      <p className="mt-2 text-sm font-medium text-emerald-600">
        {formatDashboardCurrency(category.value)}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {category.percentage.toFixed(1)}% of inventory value
      </p>

      <p className="mt-1 text-xs text-slate-500">
        {formatNumber(category.totalUnits)} units
      </p>
    </div>
  )
}

const CategoryDistributionChart = ({
  categories = []
}) => {
  const [selectedId, setSelectedId] = useState(null)

  const chartData = useMemo(
    () => prepareCategoryData(categories),
    [categories]
  )

  const totalValue = chartData.reduce(
    (total, category) => total + category.value,
    0
  )

  const selectedCategory = chartData.find(
    category => category.id === selectedId
  )

  const displayedValue =
    selectedCategory?.value ?? totalValue

  const toggleCategory = id => {
    setSelectedId(previous =>
      previous === id ? null : id
    )
  }

  return (
    <DashboardPanel
      title="Inventory value by category"
      description="Distribution based on current product costs."
    >
      {chartData.length === 0 ? (
        <EmptyState
          icon={ChartPie}
          title="No inventory value"
          description="Categories will appear here when inventory has a positive monetary value."
        />
      ) : (
        <>
          <div
            role="img"
            aria-label="Inventory value distribution donut chart"
            className="relative h-64 w-full"
          >
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="65%"
                  outerRadius="90%"
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                  onClick={item =>
                    toggleCategory(item.id)
                  }
                >
                  {chartData.map(category => (
                    <Cell
                      key={category.id}
                      fill={category.color}
                      opacity={
                        !selectedCategory ||
                        selectedCategory.id === category.id
                          ? 1
                          : 0.2
                      }
                      className="cursor-pointer"
                    />
                  ))}
                </Pie>

                <Tooltip
                  content={<CategoryTooltip />}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900">
                {formatCompactCurrency(displayedValue)}
              </span>

              <span className="mt-1 max-w-32 truncate text-center text-xs text-slate-500">
                {selectedCategory?.name ?? 'Total value'}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-1">
            {chartData.map(category => (
              <button
                key={category.id}
                type="button"
                aria-pressed={
                  selectedCategory?.id === category.id
                }
                onClick={() =>
                  toggleCategory(category.id)
                }
                className={`
                  flex w-full items-center gap-3
                  rounded-lg px-2 py-2
                  text-left transition
                  hover:bg-slate-50
                  ${
                    selectedCategory?.id === category.id
                      ? 'bg-slate-100'
                      : ''
                  }
                `}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-sm"
                  style={{
                    backgroundColor: category.color
                  }}
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-700">
                    {category.name}
                  </p>

                  <p className="text-xs text-slate-500">
                    {formatNumber(category.totalUnits)} units
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-slate-900">
                    {formatDashboardCurrency(category.value)}
                  </p>

                  <p className="text-xs text-slate-500">
                    {category.percentage.toFixed(1)}%
                  </p>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </DashboardPanel>
  )
}

export default CategoryDistributionChart
