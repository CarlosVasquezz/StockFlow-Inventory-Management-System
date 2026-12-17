
import {
  useMemo,
  useState
} from 'react'

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import {
  ArrowDownLeft,
  ArrowUpRight,
  Activity,
  ChartNoAxesCombined
} from 'lucide-react'

import DashboardPanel from './DashboardPanel'

import EmptyState from '../../../components/common/EmptyState'

import {
  DASHBOARD_PERIODS,
  MOVEMENT_COLORS,
  prepareMovementData,
  formatNumber,
  formatCompactNumber,
  formatSignedNumber
} from '../../../utils/dashboard'

const SERIES = [
  {
    key: 'stockIn',
    label: 'Stock in'
  },
  {
    key: 'stockOut',
    label: 'Stock out'
  },
  {
    key: 'positiveAdjustments',
    label: 'Positive adjustments'
  },
  {
    key: 'negativeAdjustments',
    label: 'Negative adjustments'
  }
]

const MovementMetric = ({
  label,
  value,
  icon: Icon,
  color
}) => (
  <div className="rounded-lg bg-slate-50 p-3">
    <div className="flex items-center gap-2">
      <Icon
        size={16}
        className={color}
      />

      <span className="text-xs font-medium text-slate-500">
        {label}
      </span>
    </div>

    <p className={`mt-2 text-xl font-semibold ${color}`}>
      {value}
    </p>
  </div>
)

const MovementTooltip = ({
  active,
  payload,
  label
}) => {
  if (!active || !payload?.length) {
    return null
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
      <p className="mb-2 text-sm font-semibold text-slate-900">
        {label}
      </p>

      <div className="space-y-2">
        {payload.map(item => (
          <div
            key={item.dataKey}
            className="flex items-center justify-between gap-5 text-xs"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{
                  backgroundColor: item.color
                }}
              />

              <span className="text-slate-600">
                {item.name}
              </span>
            </div>

            <span className="font-semibold text-slate-900">
              {formatNumber(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

const MovementTrendChart = ({
  movements,
  days,
  onPeriodChange,
  loading = false
}) => {
  const [visibleSeries, setVisibleSeries] = useState(
    SERIES.map(series => series.key)
  )

  const chartData = useMemo(
    () => prepareMovementData(
      movements?.trends ?? []
    ),
    [movements]
  )

  const totals = movements?.totals ?? {}

  const hasMovements = chartData.some(
    item => item.movementCount > 0
  )

  const toggleSeries = key => {
    setVisibleSeries(previous => {
      if (previous.includes(key)) {
        if (previous.length === 1) {
          return previous
        }

        return previous.filter(
          item => item !== key
        )
      }

      return [...previous, key]
    })
  }

  return (
    <DashboardPanel
      title="Stock movement trends"
      description="Inventory activity during the selected period."
      action={
        <select
          aria-label="Movement analytics period"
          value={days}
          onChange={event =>
            onPeriodChange(event.target.value)
          }
          className="
            rounded-lg
            border border-slate-200
            bg-white px-3 py-2
            text-sm text-slate-700
            outline-none
            focus:border-emerald-500
          "
        >
          {DASHBOARD_PERIODS.map(period => (
            <option
              key={period.value}
              value={period.value}
            >
              {period.label}
            </option>
          ))}
        </select>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <MovementMetric
          label="Stock in"
          value={formatNumber(totals.stockIn)}
          icon={ArrowDownLeft}
          color="text-emerald-600"
        />

        <MovementMetric
          label="Stock out"
          value={formatNumber(totals.stockOut)}
          icon={ArrowUpRight}
          color="text-slate-600"
        />

        <MovementMetric
          label="Net change"
          value={formatSignedNumber(totals.netChange)}
          icon={Activity}
          color={
            Number(totals.netChange) < 0
              ? 'text-red-600'
              : 'text-emerald-600'
          }
        />
      </div>

      <div
        aria-busy={loading}
        className="relative mt-6"
      >
        {loading && (
          <div className="mb-3 text-xs text-slate-500">
            Updating movement analytics...
          </div>
        )}

        {!hasMovements ? (
          <EmptyState
            icon={ChartNoAxesCombined}
            title="No movements in this period"
            description="Stock movements will appear here once inventory activity is registered."
          />
        ) : (
          <>
            <div
              role="img"
              aria-label="Daily stock movement bar chart"
              className="h-72 w-full min-w-0 sm:h-80"
            >
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 5,
                    left: 0,
                    bottom: 5
                  }}
                  barGap={2}
                >
                  <CartesianGrid
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fontSize: 11,
                      fill: '#64748B'
                    }}
                    minTickGap={24}
                  />

                  <YAxis
                    width={45}
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={formatCompactNumber}
                    tick={{
                      fontSize: 11,
                      fill: '#64748B'
                    }}
                  />

                  <Tooltip
                    content={<MovementTooltip />}
                    cursor={{
                      fill: '#F1F5F9'
                    }}
                  />

                  {SERIES
                    .filter(series =>
                      visibleSeries.includes(series.key)
                    )
                    .map(series => (
                      <Bar
                        key={series.key}
                        dataKey={series.key}
                        name={series.label}
                        fill={MOVEMENT_COLORS[series.key]}
                        radius={[4, 4, 0, 0]}
                        maxBarSize={22}
                        isAnimationActive={false}
                      />
                    ))}
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 flex flex-wrap justify-center gap-4">
              {SERIES.map(series => {
                const visible = visibleSeries.includes(
                  series.key
                )

                return (
                  <button
                    key={series.key}
                    type="button"
                    aria-pressed={visible}
                    onClick={() =>
                      toggleSeries(series.key)
                    }
                    className={`
                      flex items-center gap-2
                      text-xs transition
                      ${
                        visible
                          ? 'text-slate-600'
                          : 'text-slate-400 line-through'
                      }
                    `}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{
                        backgroundColor:
                          MOVEMENT_COLORS[series.key]
                      }}
                    />

                    {series.label}
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      <div className="mt-5 flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span>
          {formatNumber(totals.movementCount)} movements
        </span>

        <span>
          {movements?.startDate ?? '—'}
          {' — '}
          {movements?.endDate ?? '—'}
        </span>
      </div>
    </DashboardPanel>
  )
}

export default MovementTrendChart
