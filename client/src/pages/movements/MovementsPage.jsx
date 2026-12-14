
import {
  useState,
  useCallback,
  useRef
} from 'react'

import {
  Plus,
  RefreshCw,
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import SearchInput from '../../components/common/SearchInput'
import Pagination from '../../components/common/Pagination'

import MovementForm from '../../components/movements/MovementForm'
import MovementTable from '../../components/movements/MovementTable'
import MovementDetailModal from '../../components/movements/MovementDetailModal'

import { useAuth } from '../../hooks/useAuth'
import { useDebounce } from '../../hooks/useDebounce'
import useApiQuery from '../../hooks/useApiQuery'

import * as MovementService
  from '../../services/movement.service'

import api from '../../services/api'

import {
  getErrorMessage
} from '../../utils/getErrorMessage'

import {
  formatQuantity
} from '../../utils/movement'

const selectClass = `
  rounded-lg border border-slate-200
  bg-white px-3 py-2.5 text-sm
  outline-none focus:border-emerald-500
`

const MovementsPage = () => {
  const { user } = useAuth()

  // Filters

  const [search, setSearch] = useState('')
  const [movementType, setMovementType] = useState('all')
  const [warehouseId, setWarehouseId] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  // Modal states

  const [formOpen, setFormOpen] = useState(false)
  const [selectedMovementId, setSelectedMovementId] =
    useState(null)

  // Mutation states

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const submittingRef = useRef(false)

  const debouncedSearch = useDebounce(search, 350)

  const invalidDateRange = Boolean(
    dateFrom && dateTo && dateFrom > dateTo
  )

  // Load movement history

  const loadMovements = useCallback(
    signal => MovementService.getMovements(
      {
        page,
        limit,
        search: debouncedSearch,
        movementType,
        warehouseId,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined
      },
      signal
    ),
    [
      page,
      limit,
      debouncedSearch,
      movementType,
      warehouseId,
      dateFrom,
      dateTo
    ]
  )

  const movementQuery = useApiQuery(
    loadMovements,
    !invalidDateRange
  )

  // Load warehouse options

  const loadWarehouses = useCallback(
    async signal => {
      const response = await api.get(
        '/warehouses/options',
        { signal }
      )

      return response.data.data
    },
    []
  )

  const warehouseQuery = useApiQuery(loadWarehouses)

  const movements =
    movementQuery.data?.movements || []

  const summary =
    movementQuery.data?.summary

  const pagination =
    movementQuery.data?.pagination

  const warehouses =
    warehouseQuery.data || []

  const statValue = value =>
    summary ? formatQuantity(value) : '—'

  // Filter handlers

  const changeFilter = (setter, value) => {
    setter(value)
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setMovementType('all')
    setWarehouseId('all')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  // Modal handlers

  const openForm = () => {
    setFormError('')
    setFormOpen(true)
  }

  const closeForm = () => {
    if (submittingRef.current) return

    setFormOpen(false)
    setFormError('')
  }

  // Register movement

  const handleCreateMovement = async data => {
    if (submittingRef.current) return

    submittingRef.current = true
    setSubmitting(true)
    setFormError('')

    try {
      const movement =
        await MovementService.createMovement(data)

      toast.success(
        'Stock movement registered successfully'
      )

      setFormOpen(false)
      setPage(1)

      movementQuery.refetch()

      setSelectedMovementId(movement.id)

    } catch (error) {
      const uncertainResult =
        !error.response ||
        error.response.status >= 500

      const message = uncertainResult
        ? 'The result could not be confirmed. Check movement history before submitting again.'
        : getErrorMessage(error)

      setFormError(message)

      toast.error(message)

      movementQuery.refetch()

      if (uncertainResult) {
        setFormOpen(false)
      }

    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">

      <PageHeader
        title="Stock Movements"
        description="Track and manage inventory transactions."
      >
        <Button onClick={openForm}>
          <Plus size={18} />
          New movement
        </Button>
      </PageHeader>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total movements"
          value={statValue(summary?.totalMovements)}
          description="All registered transactions"
          icon={ArrowLeftRight}
          variant="blue"
        />

        <StatCard
          title="Units received"
          value={statValue(summary?.totalUnitsIn)}
          description="Total units from stock in"
          icon={ArrowDownLeft}
          variant="emerald"
        />

        <StatCard
          title="Units dispatched"
          value={statValue(summary?.totalUnitsOut)}
          description="Total units from stock out"
          icon={ArrowUpRight}
          variant="violet"
        />

        <StatCard
          title="Adjustments"
          value={statValue(summary?.adjustmentMovements)}
          description="Physical stock corrections"
          icon={SlidersHorizontal}
          variant="amber"
        />

      </div>

      {/* History */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

        <div className="space-y-4 border-b border-slate-200 p-4">

          <div>
            <h2 className="font-semibold text-slate-800">
              Movement history
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review all registered inventory transactions.
            </p>
          </div>

          {/* Search and filters */}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">

            <SearchInput
              value={search}
              onChange={value =>
                changeFilter(setSearch, value)
              }
              placeholder="Search product, SKU or reference..."
            />

            <select
              aria-label="Movement type"
              value={movementType}
              onChange={event =>
                changeFilter(
                  setMovementType,
                  event.target.value
                )
              }
              className={selectClass}
            >
              <option value="all">All movement types</option>
              <option value="IN">Stock in</option>
              <option value="OUT">Stock out</option>
              <option value="ADJUSTMENT">Adjustments</option>
            </select>

            <select
              aria-label="Warehouse"
              value={warehouseId}
              disabled={
                warehouseQuery.loading ||
                Boolean(warehouseQuery.error)
              }
              onChange={event =>
                changeFilter(
                  setWarehouseId,
                  event.target.value
                )
              }
              className={selectClass}
            >
              <option value="all">
                All warehouses
              </option>

              {warehouses.map(warehouse => (
                <option
                  key={warehouse.id}
                  value={warehouse.id}
                >
                  {warehouse.name}
                </option>
              ))}
            </select>

          </div>

          {warehouseQuery.error && (
            <div className="flex items-center gap-3">

              <p className="text-sm text-red-600">
                Unable to load warehouse filters.
              </p>

              <Button
                variant="secondary"
                onClick={warehouseQuery.refetch}
              >
                Retry
              </Button>

            </div>
          )}

          {/* Date range */}

          <div className="flex flex-wrap items-end gap-3">

            <div>
              <label
                htmlFor="date-from"
                className="mb-1 block text-xs font-medium text-slate-500"
              >
                From
              </label>

              <input
                id="date-from"
                type="date"
                value={dateFrom}
                onChange={event =>
                  changeFilter(
                    setDateFrom,
                    event.target.value
                  )
                }
                className={selectClass}
              />
            </div>

            <div>
              <label
                htmlFor="date-to"
                className="mb-1 block text-xs font-medium text-slate-500"
              >
                To
              </label>

              <input
                id="date-to"
                type="date"
                value={dateTo}
                onChange={event =>
                  changeFilter(
                    setDateTo,
                    event.target.value
                  )
                }
                className={selectClass}
              />
            </div>

            <Button
              variant="secondary"
              onClick={resetFilters}
            >
              Clear filters
            </Button>

            <Button
              variant="secondary"
              disabled={invalidDateRange}
              loading={movementQuery.loading}
              onClick={movementQuery.refetch}
            >
              <RefreshCw size={16} />
              Refresh
            </Button>

          </div>

          {invalidDateRange && (
            <p role="alert" className="text-sm text-red-600">
              Start date cannot be after end date.
            </p>
          )}

        </div>

        {/* Table */}

        {invalidDateRange ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Select a valid date range.
          </div>
        ) : movementQuery.error ? (
          <div className="space-y-3 p-8 text-center">

            <p className="text-sm text-red-600">
              {getErrorMessage(movementQuery.error)}
            </p>

            <Button
              variant="secondary"
              onClick={movementQuery.refetch}
            >
              Retry
            </Button>

          </div>
        ) : (
          <>
            <MovementTable
              movements={movements}
              loading={movementQuery.loading}
              onView={setSelectedMovementId}
            />

            {pagination && (
              <Pagination
                page={page}
                limit={limit}
                total={pagination.total}
                totalPages={pagination.totalPages}
                disabled={movementQuery.loading}
                onPageChange={setPage}
                onLimitChange={value => {
                  setLimit(Number(value))
                  setPage(1)
                }}
              />
            )}
          </>
        )}

      </section>

      {/* Register movement modal */}

      {formOpen && (
        <Modal
          open={true}
          onClose={closeForm}
          busy={submitting}
          title="Register stock movement"
          description="Create a new inventory transaction."
        >
          <MovementForm
            role={user?.role}
            submitting={submitting}
            serverError={formError}
            onSubmit={handleCreateMovement}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {/* Movement details */}

      {selectedMovementId !== null && (
        <MovementDetailModal
          key={selectedMovementId}
          movementId={selectedMovementId}
          onClose={() => setSelectedMovementId(null)}
        />
      )}

    </div>
  )
}

export default MovementsPage
