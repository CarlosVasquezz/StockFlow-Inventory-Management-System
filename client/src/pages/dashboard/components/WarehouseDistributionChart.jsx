
import {
  useMemo,
  useState
} from 'react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'

import {
  Warehouse
} from 'lucide-react'

import DashboardPanel from './DashboardPanel'

import EmptyState from '../../../components/common/EmptyState'

import {
  prepareWarehouseData,
  formatNumber,
  formatCompactNumber,
  formatDashboardCurrency,
  formatCompactCurrency
} from '../../../utils/dashboard'

const WarehouseTooltip = ({
  active,
  payload
}) => {
  if (!active || !payload?.length) {
    return null
  }

  const warehouse = payload[0].payload

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
      <p className="text-sm font-semibold text-slate-900">
        {warehouse.name}
      </p>

      <div className="mt-2 space-y-1 text-xs text-slate-600">
        <p>
          Value: {formatDashboardCurrency(warehouse.value)}
        </p>

        <p>
          Units: {formatNumber(warehouse.totalUnits)}
        </p>

        <p>
          Products: {formatNumber(warehouse.productCount)}
        </p>

        <p>
          Alerts: {formatNumber(warehouse.stockAlerts)}
        </p>

        <p>
          Status: {warehouse.isActive ? 'Active' : 'Inactive'}
        </p>
      </div>
    </div>
  )
}

const WarehouseDistributionChart = ({
  warehouses = []
}) => {
  const [metric, setMetric] = useState('value')

  const chartData = useMemo(() => {
    return prepareWarehouseData(warehouses)
      .sort((a, b) => b[metric] - a[metric])
  }, [warehouses, metric])

  const isCurrency = metric === 'value'

  const total = chartData.reduce(
    (sum, warehouse) => sum + warehouse[metric],
    0
  )

  const chartHeight = Math.max(
    260,
    chartData.length * 42 + 40
  )

  const formatValue = isCurrency
    ? formatDashboardCurrency
    : formatNumber

  const formatAxis = isCurrency
    ? formatCompactCurrency
    : formatCompactNumber

  return (
    <DashboardPanel
      title="Inventory by warehouse"
      description="Compare inventory across storage locations."
      action={
        <div className="flex rounded-lg bg-slate-100 p-1">
          {[
            { key: 'value', label: 'Value' },
            { key: 'totalUnits', label: 'Units' }
          ].map(option => (
            <button
              key={option.key}
              type="button"
              aria-pressed={metric === option.key}
              onClick={() => setMetric(option.key)}
              className={`
                rounded-md px-3 py-1.5
                text-xs font-medium transition
                ${
                  metric === option.key
                    ? 'bg-white text-emerald-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      }
    >
      {chartData.length === 0 ? (
        <EmptyState
          icon={Warehouse}
          title="No warehouses available"
          description="Warehouse analytics will appear after storage locations are registered."
        />
      ) : (
        <>
          <div className="max-h-96 overflow-y-auto">
            <div
              role="img"
              aria-label={`Warehouse distribution by ${
                isCurrency ? 'inventory value' : 'units'
              }`}
              style={{ height: chartHeight }}
              className="w-full min-w-0"
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{
                    top: 5,
                    right: 15,
                    left: 0,
                    bottom: 5
                  }}
                >
                  <CartesianGrid
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    domain={[0, 'auto']}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatAxis}
                    tick={{
                      fontSize: 10,
                      fill: '#64748B'
                    }}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={105}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                    tickFormatter={name =>
                      name.length > 17
                        ? `${name.slice(0, 17)}…`
                        : name
                    }
                    tick={{
                      fontSize: 11,
                      fill: '#64748B'
                    }}
                  />

                  <Tooltip
                    content={<WarehouseTooltip />}
                    cursor={{
                      fill: '#F1F5F9'
                    }}
                  />

                  <Bar
                    dataKey={metric}
                    radius={[0, 5, 5, 0]}
                    maxBarSize={24}
                    isAnimationActive={false}
                  >
                    {chartData.map(warehouse => (
                      <Cell
                        key={warehouse.id}
                        fill={
                          !warehouse.isActive
                            ? '#CBD5E1'
                            : isCurrency
                              ? '#059669'
                              : '#3B82F6'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-5 rounded-lg bg-slate-50 p-4">
            <p className="text-sm text-slate-500">
              Total across warehouses
            </p>

            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatValue(total)}

              {!isCurrency && (
                <span className="ml-2 text-sm font-normal text-slate-500">
                  units
                </span>
              )}
            </p>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Inactive warehouses are displayed in gray.
          </p>
        </>
      )}
    </DashboardPanel>
  )
}

export default WarehouseDistributionChart
