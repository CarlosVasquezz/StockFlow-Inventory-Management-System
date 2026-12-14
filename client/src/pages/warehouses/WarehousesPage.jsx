
import {
  useEffect,
  useState,
  useRef
} from 'react'

import {
  Plus,
  Warehouse,
  CheckCircle2,
  Archive,
  Boxes,
  RefreshCw,
  AlertCircle,
  LockKeyhole
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import SearchInput from '../../components/common/SearchInput'
import Pagination from '../../components/common/Pagination'

import WarehouseForm from './components/WarehouseForm'
import WarehouseTable from './components/WarehouseTable'

import { useDebounce } from '../../hooks/useDebounce'

import {
  getErrorMessage
} from '../../utils/getErrorMessage'

import * as warehouseService from '../../services/warehouse.service'

const numberFormatter = new Intl.NumberFormat(
  'en-US'
)

const WarehousesPage = () => {
  // Data

  const [warehouses, setWarehouses] = useState([])
  const [summary, setSummary] = useState(null)

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })

  // Filters

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const debouncedSearch = useDebounce(
    search,
    350
  )

  // Request states

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const mutationLock = useRef(false)

  // Modal states

  const [formOpen, setFormOpen] = useState(false)

  const [
    selectedWarehouse,
    setSelectedWarehouse
  ] = useState(null)

  const [
    statusWarehouse,
    setStatusWarehouse
  ] = useState(null)

  const [
    restrictedWarehouse,
    setRestrictedWarehouse
  ] = useState(null)

  // Load warehouses

  useEffect(() => {
    const controller = new AbortController()

    const loadWarehouses = async () => {
      setLoading(true)
      setLoadError('')

      try {
        const data =
          await warehouseService.getWarehouses(
            {
              search: debouncedSearch.trim(),
              status,
              page,
              limit
            },
            controller.signal
          )

        if (controller.signal.aborted) {
          return
        }

        const lastPage = Math.max(
          1,
          data.pagination.totalPages
        )

        if (page > lastPage) {
          setPage(lastPage)
          return
        }

        setWarehouses(data.warehouses)
        setSummary(data.summary)
        setPagination(data.pagination)
      } catch (error) {
        if (
          controller.signal.aborted ||
          error.code === 'ERR_CANCELED'
        ) {
          return
        }

        setLoadError(
          getErrorMessage(
            error,
            'Unable to load warehouses'
          )
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadWarehouses()

    return () => controller.abort()
  }, [
    debouncedSearch,
    status,
    page,
    limit,
    refreshKey
  ])

  // Refresh

  const refreshWarehouses = () => {
    setRefreshKey(previous => previous + 1)
  }

  // Filter handlers

  const handleSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleStatusChange = (event) => {
    setStatus(event.target.value)
    setPage(1)
  }

  const handleLimitChange = (value) => {
    setLimit(Number(value))
    setPage(1)
  }

  // Form handlers

  const handleCreate = () => {
    setSelectedWarehouse(null)
    setFormError('')
    setFormOpen(true)
  }

  const handleEdit = (warehouse) => {
    setSelectedWarehouse(warehouse)
    setFormError('')
    setFormOpen(true)
  }

  const closeForm = () => {
    if (mutationLock.current) return

    setFormOpen(false)
    setSelectedWarehouse(null)
    setFormError('')
  }

  // Create and update

  const handleSave = async (data) => {
    if (mutationLock.current) return

    mutationLock.current = true

    setSaving(true)
    setFormError('')

    try {
      if (selectedWarehouse) {
        await warehouseService.updateWarehouse(
          selectedWarehouse.id,
          data
        )

        toast.success(
          'Warehouse updated successfully'
        )
      } else {
        await warehouseService.createWarehouse(
          data
        )

        toast.success(
          'Warehouse created successfully'
        )
      }

      setFormOpen(false)
      setSelectedWarehouse(null)

      refreshWarehouses()
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          'Unable to save warehouse'
        )
      )
    } finally {
      mutationLock.current = false
      setSaving(false)
    }
  }

  // Status validation

  const handleStatusRequest = (warehouse) => {
    if (mutationLock.current) return

    if (
      warehouse.isActive &&
      warehouse.totalUnits > 0
    ) {
      setRestrictedWarehouse(warehouse)
      return
    }

    setStatusWarehouse(warehouse)
  }

  // Confirm status change

  const handleConfirmStatus = async () => {
    if (
      mutationLock.current ||
      !statusWarehouse
    ) {
      return
    }

    mutationLock.current = true

    setSaving(true)

    const nextStatus =
      !statusWarehouse.isActive

    try {
      await warehouseService.updateWarehouseStatus(
        statusWarehouse.id,
        nextStatus
      )

      toast.success(
        nextStatus
          ? 'Warehouse reactivated successfully'
          : 'Warehouse deactivated successfully'
      )

      setStatusWarehouse(null)

      refreshWarehouses()
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          'Unable to update warehouse status'
        )
      )

      // Stock may have changed since
      // the last warehouse query.

      if (error.response?.status === 409) {
        setStatusWarehouse(null)
        refreshWarehouses()
      }
    } finally {
      mutationLock.current = false
      setSaving(false)
    }
  }

  // Statistics

  const formatNumber = (value) => (
    value === undefined || value === null
      ? '—'
      : numberFormatter.format(value)
  )

  const stats = [
    {
      title: 'Total warehouses',
      value: formatNumber(summary?.total),
      description: 'Registered storage locations',
      icon: Warehouse,
      variant: 'blue'
    },
    {
      title: 'Active warehouses',
      value: formatNumber(summary?.active),
      description: 'Available for operations',
      icon: CheckCircle2,
      variant: 'emerald'
    },
    {
      title: 'Inactive warehouses',
      value: formatNumber(summary?.inactive),
      description: 'Currently unavailable',
      icon: Archive,
      variant: 'amber'
    },
    {
      title: 'Total stock units',
      value: formatNumber(summary?.totalUnits),
      description: 'Across all warehouses',
      icon: Boxes,
      variant: 'violet'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Page header */}

      <PageHeader
        title="Warehouses"
        description="
          Manage storage locations
          and inventory distribution.
        "
      >
        <Button onClick={handleCreate}>
          <Plus size={18} />
          Add warehouse
        </Button>
      </PageHeader>

      {/* Statistics */}

      <div
        className="
          grid grid-cols-1 gap-4
          sm:grid-cols-2 xl:grid-cols-4
        "
      >
        {stats.map(stat => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}
      </div>

      {/* Warehouse management */}

      <section
        className="
          overflow-hidden rounded-xl
          border border-slate-200
          bg-white shadow-sm
        "
      >
        {/* Filters */}

        <div
          className="
            flex flex-col gap-3
            border-b border-slate-200 p-4
            lg:flex-row lg:items-center
            lg:justify-between
          "
        >
          <div
            className="
              flex flex-col gap-3
              sm:flex-row sm:items-center
            "
          >
            <div className="w-full sm:w-72">
              <SearchInput
                value={search}
                onChange={handleSearchChange}
                placeholder="Search warehouses..."
              />
            </div>

            <select
              value={status}
              onChange={handleStatusChange}
              aria-label="Filter warehouse status"
              className="
                rounded-lg border border-slate-200
                bg-white px-3 py-2.5
                text-sm text-slate-700
                outline-none
                focus:border-emerald-500
              "
            >
              <option value="all">
                All statuses
              </option>

              <option value="active">
                Active
              </option>

              <option value="inactive">
                Inactive
              </option>
            </select>
          </div>

          <Button
            variant="secondary"
            onClick={refreshWarehouses}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={
                loading ? 'animate-spin' : ''
              }
            />

            Refresh
          </Button>
        </div>

        {/* Error state */}

        {loadError ? (
          <div
            className="
              flex min-h-64 flex-col
              items-center justify-center
              gap-3 p-6 text-center
            "
          >
            <div
              className="
                rounded-full bg-red-50
                p-4 text-red-500
              "
            >
              <AlertCircle size={28} />
            </div>

            <h3
              className="
                font-semibold text-slate-800
              "
            >
              Unable to load warehouses
            </h3>

            <p
              className="
                max-w-md text-sm
                text-slate-500
              "
            >
              {loadError}
            </p>

            <Button
              variant="secondary"
              onClick={refreshWarehouses}
            >
              <RefreshCw size={16} />
              Try again
            </Button>
          </div>
        ) : (
          <>
            <WarehouseTable
              warehouses={warehouses}
              loading={loading}
              onEdit={handleEdit}
              onChangeStatus={handleStatusRequest}
            />

            <Pagination
              {...pagination}
              disabled={
                loading ||
                search !== debouncedSearch
              }
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
            />
          </>
        )}
      </section>

      {/* Create / Edit modal */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        busy={saving}
        title={
          selectedWarehouse
            ? 'Edit warehouse'
            : 'Add warehouse'
        }
        description={
          selectedWarehouse
            ? 'Update warehouse information.'
            : 'Create a new storage location.'
        }
      >
        {formOpen && (
          <WarehouseForm
            key={
              selectedWarehouse?.id ?? 'new'
            }
            warehouse={selectedWarehouse}
            onSubmit={handleSave}
            onCancel={closeForm}
            loading={saving}
            serverError={formError}
          />
        )}
      </Modal>

      {/* Status confirmation */}

      <ConfirmDialog
        open={Boolean(statusWarehouse)}
        title={
          statusWarehouse?.isActive
            ? 'Deactivate warehouse?'
            : 'Reactivate warehouse?'
        }
        description={
          statusWarehouse?.isActive
            ? `Deactivate "${statusWarehouse.name}"? Existing inventory records and movement history will be preserved.`
            : `Reactivate "${statusWarehouse?.name ?? ''}" for future inventory operations?`
        }
        confirmText={
          statusWarehouse?.isActive
            ? 'Deactivate'
            : 'Reactivate'
        }
        variant={
          statusWarehouse?.isActive
            ? 'danger'
            : 'primary'
        }
        loading={saving}
        onClose={() => {
          if (!mutationLock.current) {
            setStatusWarehouse(null)
          }
        }}
        onConfirm={handleConfirmStatus}
      />

      {/* Stock restriction modal */}

      <Modal
        open={Boolean(restrictedWarehouse)}
        onClose={() =>
          setRestrictedWarehouse(null)
        }
        title="Warehouse contains stock"
        description="
          This warehouse cannot be deactivated.
        "
      >
        {restrictedWarehouse && (
          <div className="space-y-4">
            <div
              className="
                flex items-start gap-3
                rounded-lg border
                border-amber-200
                bg-amber-50 p-4
              "
            >
              <LockKeyhole
                size={22}
                className="
                  shrink-0 text-amber-600
                "
              />

              <div>
                <p
                  className="
                    font-medium text-amber-900
                  "
                >
                  {restrictedWarehouse.name}
                </p>

                <p
                  className="
                    mt-1 text-sm text-amber-800
                  "
                >
                  This warehouse currently
                  contains available stock.
                  All quantities must be zero
                  before it can be deactivated.
                </p>
              </div>
            </div>

            <div
              className="
                grid grid-cols-2 gap-3
              "
            >
              <div
                className="
                  rounded-lg border
                  border-slate-200 p-4
                "
              >
                <p
                  className="
                    text-xs text-slate-500
                  "
                >
                  Registered products
                </p>

                <p
                  className="
                    mt-1 text-2xl
                    font-semibold text-slate-800
                  "
                >
                  {
                    formatNumber(
                      restrictedWarehouse.productCount
                    )
                  }
                </p>
              </div>

              <div
                className="
                  rounded-lg border
                  border-amber-200 p-4
                "
              >
                <p
                  className="
                    text-xs text-slate-500
                  "
                >
                  Stock units
                </p>

                <p
                  className="
                    mt-1 text-2xl
                    font-semibold text-amber-600
                  "
                >
                  {
                    formatNumber(
                      restrictedWarehouse.totalUnits
                    )
                  }
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="secondary"
                onClick={() =>
                  setRestrictedWarehouse(null)
                }
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default WarehousesPage
