
import {
  Link
} from 'react-router-dom'

import {
  ArrowRight,
  ShieldCheck,
  Package
} from 'lucide-react'

import DashboardPanel from './DashboardPanel'

import StockStatusBadge from '../../../components/common/StockStatusBadge'

import EmptyState from '../../../components/common/EmptyState'

import {
  formatNumber
} from '../../../utils/dashboard'

const StockAlertRow = ({
  alert
}) => {
  const quantity = Number(alert.quantity)

  const minimumStock = Number(
    alert.minimumStock
  )

  const isOutOfStock =
    alert.stockStatus === 'out_of_stock'

  const percentage = minimumStock > 0
    ? Math.min(
        quantity / minimumStock * 100,
        100
      )
    : 0

  return (
    <div className="border-b border-slate-100 py-4 last:border-b-0">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
          <Package
            size={19}
            className="text-slate-500"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="break-words text-sm font-semibold text-slate-800">
                {alert.productName}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {alert.sku}
                {' · '}
                {alert.warehouseName}
              </p>
            </div>

            <StockStatusBadge
              status={alert.stockStatus}
            />
          </div>

          <div
            role="progressbar"
            aria-label={`Stock level for ${alert.productName}`}
            aria-valuemin={0}
            aria-valuemax={Math.max(minimumStock, 1)}
            aria-valuenow={Math.min(
              quantity,
              Math.max(minimumStock, 1)
            )}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className={`
                h-full rounded-full
                ${
                  isOutOfStock
                    ? 'bg-red-500'
                    : 'bg-amber-500'
                }
              `}
              style={{
                width: `${percentage}%`
              }}
            />
          </div>

          <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs">
            <span className="text-slate-500">
              {formatNumber(quantity)}
              {' / '}
              {formatNumber(minimumStock)} units
            </span>

            <span
              className={
                isOutOfStock
                  ? 'font-medium text-red-600'
                  : 'font-medium text-amber-600'
              }
            >
              Shortage: {formatNumber(alert.shortage)}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

const StockAlertsTable = ({
  alerts = [],
  totalAlerts = 0
}) => {
  return (
    <DashboardPanel
      title="Stock alerts"
      description="Inventory records requiring attention."
      action={
        <Link
          to="/inventory"
          className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700"
        >
          View inventory

          <ArrowRight size={14} />
        </Link>
      }
    >
      {alerts.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No stock alerts"
          description="No registered inventory records currently meet the stock alert criteria."
        />
      ) : (
        <>
          <div className="max-h-[440px] overflow-y-auto">
            {alerts.map(alert => (
              <StockAlertRow
                key={alert.id}
                alert={alert}
              />
            ))}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">
              Showing {formatNumber(alerts.length)}
              {' of '}
              {formatNumber(totalAlerts)} alerts
            </p>
          </div>
        </>
      )}
    </DashboardPanel>
  )
}

export default StockAlertsTable
