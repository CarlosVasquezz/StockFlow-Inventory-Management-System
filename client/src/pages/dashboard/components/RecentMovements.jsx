
import {
  Link
} from 'react-router-dom'

import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRight,
  SlidersHorizontal,
  History
} from 'lucide-react'

import DashboardPanel from './DashboardPanel'

import EmptyState from '../../../components/common/EmptyState'

import {
  formatNumber,
  formatSignedNumber,
  formatDashboardDateTime
} from '../../../utils/dashboard'

const MOVEMENT_CONFIG = {
  IN: {
    label: 'Stock in',
    icon: ArrowDownLeft,
    background: 'bg-emerald-50',
    color: 'text-emerald-600'
  },

  OUT: {
    label: 'Stock out',
    icon: ArrowUpRight,
    background: 'bg-red-50',
    color: 'text-red-600'
  },

  ADJUSTMENT: {
    label: 'Adjustment',
    icon: SlidersHorizontal,
    background: 'bg-blue-50',
    color: 'text-blue-600'
  }
}

const MovementRow = ({
  movement
}) => {
  const config = MOVEMENT_CONFIG[
    movement.movementType
  ] ?? {
    label: 'Movement',
    icon: History,
    background: 'bg-slate-100',
    color: 'text-slate-600'
  }

  const Icon = config.icon

  const quantity = Number(
    movement.quantity
  )

  const quantityColor = quantity < 0
    ? 'text-red-600'
    : 'text-emerald-600'

  return (
    <div className="flex items-start gap-3 border-b border-slate-100 py-4 last:border-b-0">
      <div
        className={`
          flex h-10 w-10 shrink-0
          items-center justify-center
          rounded-lg
          ${config.background}
        `}
      >
        <Icon
          size={20}
          className={config.color}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="break-words text-sm font-semibold text-slate-800">
          {movement.productName}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {movement.sku}
          {' · '}
          {movement.warehouseName}
        </p>

        <div className="mt-1.5 flex flex-wrap items-center gap-1 text-xs">
          <span className={`font-medium ${config.color}`}>
            {config.label}
          </span>

          <span className="text-slate-400">
            ·
          </span>

          <span className="text-slate-500">
            {movement.userName}
          </span>
        </div>

        <p className="mt-1 text-xs text-slate-400">
          {formatDashboardDateTime(
            movement.createdAt
          )}
        </p>

        {movement.reference && (
          <p className="mt-1 break-all text-xs text-slate-500">
            Ref: {movement.reference}
          </p>
        )}
      </div>

      <div className="shrink-0 text-right">
        <p className={`text-sm font-semibold ${quantityColor}`}>
          {formatSignedNumber(quantity)}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {formatNumber(movement.previousStock)}
          {' → '}
          {formatNumber(movement.newStock)}
        </p>
      </div>
    </div>
  )
}

const RecentMovements = ({
  movements = []
}) => {
  return (
    <DashboardPanel
      title="Recent movements"
      description="Latest inventory activity across warehouses."
      action={
        <Link
          to="/movements"
          className="flex items-center gap-1 text-xs font-medium text-emerald-600 hover:text-emerald-700"
        >
          View all

          <ArrowRight size={14} />
        </Link>
      }
    >
      {movements.length === 0 ? (
        <EmptyState
          icon={History}
          title="No stock movements yet"
          description="Inventory transactions will appear here as they are registered."
        />
      ) : (
        <div className="max-h-[440px] overflow-y-auto">
          {movements.map(movement => (
            <MovementRow
              key={movement.id}
              movement={movement}
            />
          ))}
        </div>
      )}
    </DashboardPanel>
  )
}

export default RecentMovements
