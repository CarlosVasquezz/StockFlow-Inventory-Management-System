import { useCallback } from 'react'

import {
  ShieldCheck,
  Package,
  LoaderCircle
} from 'lucide-react'

import Modal from '../common/Modal'
import Button from '../common/Button'
import MovementTypeBadge from './MovementTypeBadge'

import useApiQuery from '../../hooks/useApiQuery'

import {
  getMovementById
} from '../../services/movement.service'

import {
  getErrorMessage
} from '../../utils/getErrorMessage'

import {
  formatQuantity,
  formatSignedQuantity,
  formatMovementDate
} from '../../utils/movement'

const DetailField = ({ label, value }) => (
  <div>
    <p className="text-xs text-slate-500">
      {label}
    </p>

    <p className="mt-1 break-words text-sm font-medium text-slate-800">
      {value || '—'}
    </p>
  </div>
)

const MovementDetailModal = ({
  movementId,
  onClose
}) => {
  const loadMovement = useCallback(
    signal => getMovementById(movementId, signal),
    [movementId]
  )

  const {
    data: movement,
    loading,
    error,
    refetch
  } = useApiQuery(loadMovement)

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Movement details"
      description={`Transaction #${movementId}`}
    >

      {loading ? (
        <div className="flex justify-center py-12">
          <LoaderCircle
            size={28}
            className="animate-spin text-emerald-600"
          />
        </div>
      ) : error ? (
        <div className="space-y-3">

          <p className="text-sm text-red-600">
            {getErrorMessage(error)}
          </p>

          <Button
            variant="secondary"
            onClick={refetch}
          >
            Retry
          </Button>

        </div>
      ) : movement && (
        <div className="space-y-5">

          <MovementTypeBadge
            type={movement.movementType}
          />

          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">

            <Package
              size={28}
              className="text-slate-500"
            />

            <div>
              <p className="font-semibold">
                {movement.productName}
              </p>

              <p className="text-sm text-slate-500">
                {movement.sku} · {movement.warehouseName}
              </p>
            </div>

          </div>

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 p-4 text-center">

            <div>
              <p className="text-xs text-slate-500">
                Previous
              </p>

              <p className="mt-1 text-xl font-semibold">
                {formatQuantity(movement.previousStock)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Variation
              </p>

              <p
                className={`mt-1 text-xl font-semibold ${
                  movement.quantity > 0
                    ? 'text-emerald-600'
                    : 'text-red-600'
                }`}
              >
                {formatSignedQuantity(movement.quantity)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                New stock
              </p>

              <p className="mt-1 text-xl font-semibold">
                {formatQuantity(movement.newStock)}
              </p>
            </div>

          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

            <DetailField
              label="Performed by"
              value={movement.userName}
            />

            <DetailField
              label="Reference"
              value={movement.reference}
            />

            <DetailField
              label="Date"
              value={formatMovementDate(movement.createdAt)}
            />

            <DetailField
              label="Warehouse"
              value={movement.warehouseName}
            />

          </div>

          <div>
            <p className="mb-2 text-sm font-medium">
              Notes
            </p>

            <p className="whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
              {movement.notes || 'No additional notes.'}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 text-xs text-slate-500">

            <ShieldCheck
              size={20}
              className="shrink-0 text-emerald-600"
            />

            This transaction cannot be modified through the application.

          </div>

        </div>
      )}

      <div className="mt-5 flex justify-end border-t border-slate-200 pt-4">

        <Button
          variant="secondary"
          onClick={onClose}
        >
          Close
        </Button>

      </div>

    </Modal>
  )
}

export default MovementDetailModal