
import {
  useState,
  useCallback
} from 'react'

import {
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal,
  Search,
  Package
} from 'lucide-react'

import Button from '../common/Button'
import StockMovementPreview from './StockMovementPreview'

import useApiQuery from '../../hooks/useApiQuery'
import { useDebounce } from '../../hooks/useDebounce'

import api from '../../services/api'

import {
  calculateStockPreview,
  canAdjustStock,
  formatQuantity
} from '../../utils/movement'

import {
  getErrorMessage
} from '../../utils/getErrorMessage'

const movementOptions = [
  {
    value: 'IN',
    label: 'Stock in',
    icon: ArrowDownLeft,
    color: 'text-emerald-600',
    selected: 'border-emerald-500 bg-emerald-50'
  },
  {
    value: 'OUT',
    label: 'Stock out',
    icon: ArrowUpRight,
    color: 'text-red-600',
    selected: 'border-red-500 bg-red-50'
  },
  {
    value: 'ADJUSTMENT',
    label: 'Adjustment',
    icon: SlidersHorizontal,
    color: 'text-amber-600',
    selected: 'border-amber-500 bg-amber-50'
  }
]

const inputClass = `
  w-full rounded-lg border border-slate-200
  bg-white px-3 py-2.5 text-sm
  outline-none focus:border-emerald-500
  focus:ring-2 focus:ring-emerald-100
`

const MovementForm = ({
  role,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = ''
}) => {
  const [movementType, setMovementType] =
    useState('IN')

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const [selectedInventory, setSelectedInventory] =
    useState(null)

  const [quantity, setQuantity] = useState('')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const debouncedSearch = useDebounce(search, 350)

  const loadInventory = useCallback(
    async signal => {
      const response = await api.get('/inventory', {
        params: {
          search: debouncedSearch,
          page,
          limit: 10
        },
        signal
      })

      return response.data.data
    },
    [debouncedSearch, page]
  )

  const inventoryQuery = useApiQuery(loadInventory)

  const inventoryRecords =
    inventoryQuery.data?.inventory || []

  const pagination =
    inventoryQuery.data?.pagination

  const availableRecords = inventoryRecords.filter(
    item =>
      Boolean(item.productIsActive) &&
      Boolean(item.warehouseIsActive)
  )

  const options = movementOptions.filter(
    option =>
      option.value !== 'ADJUSTMENT' ||
      canAdjustStock(role)
  )

  const preview = selectedInventory
    ? calculateStockPreview(
        Number(selectedInventory.quantity),
        movementType,
        quantity
      )
    : null

  const handleSubmit = async event => {
    event.preventDefault()

    if (submitting) return

    setError('')

    if (!selectedInventory) {
      setError('Select an inventory record')
      return
    }

    if (!preview?.valid) {
      setError(
        preview?.message || 'Invalid movement'
      )
      return
    }

    if (
      movementType === 'ADJUSTMENT' &&
      !notes.trim()
    ) {
      setError('Notes are required for adjustments')
      return
    }

    await onSubmit({
      inventoryId: selectedInventory.id,
      movementType,
      quantity: Number(quantity),
      reference: reference.trim() || null,
      notes: notes.trim() || null
    })
  }

  const refreshSelectedStock = async () => {
    if (!selectedInventory || submitting) return

    try {
      const response = await api.get(
        `/inventory/${selectedInventory.id}`
      )

      const inventory = response.data.data

      if (
        !inventory.productIsActive ||
        !inventory.warehouseIsActive
      ) {
        setSelectedInventory(null)
        setError('This inventory record is no longer active')
        inventoryQuery.refetch()
        return
      }

      setSelectedInventory(inventory)
      setError('')
      inventoryQuery.refetch()
    } catch (error) {
      setError(getErrorMessage(error))
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      noValidate
    >

      <fieldset
        disabled={submitting}
        className="space-y-5"
      >

        {/* Movement type */}

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">
            Movement type *
          </p>

          <div
            className="grid grid-cols-2 gap-2 sm:grid-cols-3"
            role="group"
            aria-label="Movement type"
          >
            {options.map(option => {
              const Icon = option.icon

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={
                    movementType === option.value
                  }
                  onClick={() => {
                    setMovementType(option.value)
                    setQuantity('')
                    setError('')
                  }}
                  className={`
                    flex flex-col items-center gap-2
                    rounded-xl border p-3
                    transition-colors
                    ${
                      movementType === option.value
                        ? option.selected
                        : 'border-slate-200 hover:bg-slate-50'
                    }
                  `}
                >
                  <Icon
                    size={24}
                    className={option.color}
                  />

                  <span className="text-xs font-medium">
                    {option.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Inventory search */}

        <div>
          <label
            htmlFor="movement-search"
            className="mb-2 block text-sm font-medium"
          >
            Search inventory
          </label>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              id="movement-search"
              type="search"
              value={search}
              maxLength={100}
              placeholder="Search product, SKU or barcode..."
              onChange={event => {
                setSearch(event.target.value)
                setPage(1)
              }}
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        {/* Inventory results */}

        <div>
          <p className="mb-2 text-sm font-medium">
            Inventory record *
          </p>

          <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-200">

            {inventoryQuery.loading ? (
              <p className="p-4 text-sm text-slate-500">
                Loading inventory...
              </p>
            ) : inventoryQuery.error ? (
              <div className="space-y-2 p-4">
                <p className="text-sm text-red-600">
                  {getErrorMessage(inventoryQuery.error)}
                </p>

                <Button
                  variant="secondary"
                  onClick={inventoryQuery.refetch}
                >
                  Retry
                </Button>
              </div>
            ) : availableRecords.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">
                No active inventory records on this page.
              </p>
            ) : (
              availableRecords.map(item => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={
                    selectedInventory?.id === item.id
                  }
                  onClick={() => {
                    setSelectedInventory(item)
                    setError('')
                  }}
                  className={`
                    flex w-full items-center gap-3
                    border-b border-slate-100
                    p-3 text-left last:border-b-0
                    ${
                      selectedInventory?.id === item.id
                        ? 'bg-emerald-50'
                        : 'hover:bg-slate-50'
                    }
                  `}
                >
                  <div className="rounded-lg bg-slate-100 p-2">
                    <Package
                      size={20}
                      className="text-slate-500"
                    />
                  </div>

                  <div className="min-w-0 flex-1">

                    <p className="truncate text-sm font-medium">
                      {item.productName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {item.sku} · {item.warehouseName}
                    </p>

                  </div>

                  <div className="text-right">

                    <p className="text-sm font-semibold">
                      {formatQuantity(item.quantity)}
                    </p>

                    <p className="text-xs text-slate-500">
                      units
                    </p>

                  </div>
                </button>
              ))
            )}

          </div>

          {pagination && (
            <div className="mt-2 flex items-center justify-between">

              <Button
                variant="secondary"
                disabled={page <= 1 || inventoryQuery.loading}
                onClick={() => setPage(old => old - 1)}
              >
                Previous
              </Button>

              <span className="text-xs text-slate-500">
                {page} / {Math.max(1, pagination.totalPages)}
              </span>

              <Button
                variant="secondary"
                disabled={
                  page >= pagination.totalPages ||
                  inventoryQuery.loading
                }
                onClick={() => setPage(old => old + 1)}
              >
                Next
              </Button>

            </div>
          )}
        </div>

        {/* Selected inventory */}

        {selectedInventory && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">

            <p className="text-xs font-medium text-emerald-700">
              Selected inventory
            </p>

            <p className="mt-1 text-sm font-semibold">
              {selectedInventory.productName}
            </p>

            <p className="text-xs text-slate-600">
              {selectedInventory.sku} · {selectedInventory.warehouseName}
            </p>

            <button
              type="button"
              onClick={refreshSelectedStock}
              className="mt-2 text-xs font-medium text-emerald-700 underline"
            >
              Refresh current stock
            </button>

          </div>
        )}

        {/* Quantity */}

        <div>
          <label
            htmlFor="movement-quantity"
            className="mb-2 block text-sm font-medium"
          >
            {movementType === 'ADJUSTMENT'
              ? 'New physical stock *'
              : 'Quantity *'}
          </label>

          <input
            id="movement-quantity"
            type="text"
            inputMode="numeric"
            value={quantity}
            maxLength={10}
            placeholder="0"
            onChange={event => {
              setQuantity(event.target.value)
              setError('')
            }}
            className={inputClass}
          />

          {movementType === 'ADJUSTMENT' && (
            <p className="mt-1 text-xs text-slate-500">
              Enter the actual physical stock, not the difference.
            </p>
          )}
        </div>

        {/* Stock preview */}

        {selectedInventory && (
          <StockMovementPreview
            currentStock={Number(selectedInventory.quantity)}
            movementType={movementType}
            quantity={quantity}
          />
        )}

        {/* Reference */}

        <div>
          <label
            htmlFor="movement-reference"
            className="mb-2 block text-sm font-medium"
          >
            Reference
          </label>

          <input
            id="movement-reference"
            value={reference}
            maxLength={100}
            placeholder="PO-2026-001"
            onChange={event => setReference(event.target.value)}
            className={inputClass}
          />
        </div>

        {/* Notes */}

        <div>
          <label
            htmlFor="movement-notes"
            className="mb-2 block text-sm font-medium"
          >
            Notes {movementType === 'ADJUSTMENT' && '*'}
          </label>

          <textarea
            id="movement-notes"
            value={notes}
            rows={3}
            maxLength={2000}
            placeholder="Describe the reason for this movement..."
            onChange={event => setNotes(event.target.value)}
            className={inputClass}
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {notes.length}/2000
          </p>
        </div>

      </fieldset>

      {(error || serverError) && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error || serverError}
        </div>
      )}

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">

        <Button
          variant="secondary"
          disabled={submitting}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={submitting}
          disabled={
            !preview?.valid ||
            (
              movementType === 'ADJUSTMENT' &&
              !notes.trim()
            )
          }
        >
          Register movement
        </Button>

      </div>

    </form>
  )
}

export default MovementForm
