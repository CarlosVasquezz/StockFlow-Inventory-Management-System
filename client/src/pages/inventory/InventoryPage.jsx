
import { useEffect, useRef, useState } from 'react'

import {
  Plus,
  Boxes,
  DollarSign,
  TriangleAlert,
  PackageX,
  RefreshCw,
  AlertCircle
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import SearchInput from '../../components/common/SearchInput'
import Pagination from '../../components/common/Pagination'

import InventoryTable from './components/InventoryTable'
import InventoryForm from './components/InventoryForm'
import MinimumStockForm from './components/MinimumStockForm'

import { useAuth } from '../../hooks/useAuth'
import { useDebounce } from '../../hooks/useDebounce'

import {
  formatCurrency
} from '../../utils/formatters'

import {
  getErrorMessage
} from '../../utils/getErrorMessage'

import * as inventoryService
  from '../../services/inventory.service'

import {
  getCategoryOptions
} from '../../services/category.service'

const selectClass = `
  rounded-lg border border-slate-200
  bg-white px-3 py-2.5 text-sm
  text-slate-700 outline-none
  focus:border-emerald-500
  focus:ring-2 focus:ring-emerald-100
`

const formatNumber = value =>
  value === undefined || value === null
    ? '—'
    : Number(value).toLocaleString('en-US')

const InventoryPage = () => {
  const { user } = useAuth()

  const canManage = [
    'admin',
    'manager'
  ].includes(user?.role)

  // Inventory data

  const [inventory, setInventory] = useState([])
  const [summary, setSummary] = useState(null)

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })

  // Filters

  const [search, setSearch] = useState('')
  const [warehouseId, setWarehouseId] = useState('all')
  const [categoryId, setCategoryId] = useState('all')
  const [stockStatus, setStockStatus] = useState('all')

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const debouncedSearch = useDebounce(search, 350)

  // Filter options

  const [warehouses, setWarehouses] = useState([])
  const [categories, setCategories] = useState([])
  const [optionsError, setOptionsError] = useState('')

  // Request state

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const savingRef = useRef(false)

  // Modal state

  const [formOpen, setFormOpen] = useState(false)
  const [selectedInventory, setSelectedInventory] =
    useState(null)

  // Load inventory

  useEffect(() => {
    if (search !== debouncedSearch) return

    const controller = new AbortController()

    const loadInventory = async () => {
      setLoading(true)
      setLoadError('')

      try {
        const data = await inventoryService.getInventory(
          {
            search: debouncedSearch.trim(),
            warehouseId: warehouseId || 'all',
            categoryId: categoryId || 'all',
            stockStatus,
            page,
            limit
          },
          controller.signal
        )

        if (controller.signal.aborted) return

        const lastPage = Math.max(
          1,
          data.pagination.totalPages
        )

        if (page > lastPage) {
          setPage(lastPage)
          return
        }

        setInventory(data.inventory)
        setSummary(data.summary)
        setPagination(data.pagination)
      } catch (error) {
        if (
          controller.signal.aborted ||
          error.code === 'ERR_CANCELED'
        ) return

        setLoadError(
          getErrorMessage(
            error,
            'Unable to load inventory'
          )
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadInventory()

    return () => controller.abort()
  }, [
    search,
    debouncedSearch,
    warehouseId,
    categoryId,
    stockStatus,
    page,
    limit,
    refreshKey
  ])

  // Load filter options for management roles

  useEffect(() => {
    if (!canManage) return

    const controller = new AbortController()

    const loadOptions = async () => {
      setOptionsError('')

      try {
        const [warehouseData, categoryData] =
          await Promise.all([
            inventoryService.getInventoryWarehouseOptions(
              controller.signal
            ),

            getCategoryOptions(controller.signal)
          ])

        if (controller.signal.aborted) return

        setWarehouses(warehouseData)
        setCategories(categoryData)
      } catch (error) {
        if (
          controller.signal.aborted ||
          error.code === 'ERR_CANCELED'
        ) return

        setOptionsError(
          getErrorMessage(
            error,
            'Unable to load filter options'
          )
        )
      }
    }

    loadOptions()

    return () => controller.abort()
  }, [canManage, refreshKey])

  // Refresh data

  const refreshInventory = () => {
    setRefreshKey(value => value + 1)
  }

  // Reset filters

  const resetFilters = () => {
    setSearch('')
    setWarehouseId('all')
    setCategoryId('all')
    setStockStatus('all')
    setPage(1)
  }

  // Open registration modal

  const handleCreate = () => {
    if (!canManage) return

    setFormError('')
    setFormOpen(true)
  }

  // Open minimum stock modal

  const handleEditMinimumStock = record => {
    if (!canManage) return

    setFormError('')
    setSelectedInventory(record)
  }

  // Close modals

  const closeForm = () => {
    if (savingRef.current) return

    setFormOpen(false)
    setSelectedInventory(null)
    setFormError('')
  }

  // Register inventory

  const handleRegister = async data => {
    if (!canManage || savingRef.current) return

    savingRef.current = true
    setSaving(true)
    setFormError('')

    try {
      const response =
        await inventoryService.createInventory(data)

      toast.success(
        response.message ||
        'Inventory registered successfully'
      )

      setFormOpen(false)
      refreshInventory()
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          'Unable to register inventory'
        )
      )
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  // Update minimum stock

  const handleUpdateMinimumStock = async minimumStock => {
    if (
      !canManage ||
      savingRef.current ||
      !selectedInventory
    ) return

    savingRef.current = true
    setSaving(true)
    setFormError('')

    try {
      const response =
        await inventoryService.updateMinimumStock(
          selectedInventory.id,
          minimumStock
        )

      toast.success(
        response.message ||
        'Minimum stock updated successfully'
      )

      setSelectedInventory(null)
      refreshInventory()
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          'Unable to update minimum stock'
        )
      )
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  const tableLoading =
    loading || search !== debouncedSearch

  // Global statistics

  const stats = [
    {
      title: 'Total stock units',
      value: formatNumber(summary?.totalUnits),
      description: 'Units across all warehouses',
      icon: Boxes,
      variant: 'emerald'
    },

    {
      title: 'Inventory value',
      value: summary
        ? formatCurrency(summary.inventoryValue)
        : '—',
      description: 'Based on current cost prices',
      icon: DollarSign,
      variant: 'blue'
    },

    {
      title: 'Low stock',
      value: formatNumber(summary?.lowStock),
      description: 'Records at minimum stock level',
      icon: TriangleAlert,
      variant: 'amber'
    },

    {
      title: 'Out of stock',
      value: formatNumber(summary?.outOfStock),
      description: 'Records with zero stock',
      icon: PackageX,
      variant: 'violet'
    }
  ]

  return (
    <div className="space-y-6">

      {/* Page header */}

      <PageHeader
        title="Inventory"
        description="
          Monitor and manage stock levels
          across all warehouses.
        "
      >
        {canManage && (
          <Button onClick={handleCreate}>
            <Plus size={18} />
            Register inventory
          </Button>
        )}
      </PageHeader>

      {/* Statistics */}

      <div className="
        grid grid-cols-1 gap-4
        sm:grid-cols-2 xl:grid-cols-4
      ">
        {stats.map(stat => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}
      </div>

      {/* Additional information */}

      <div className="
        flex flex-wrap gap-x-6 gap-y-2
        text-sm text-slate-500
      ">
        <span>
          Inventory records:{' '}
          <strong className="text-slate-700">
            {formatNumber(summary?.totalRecords)}
          </strong>
        </span>

        <span>
          Unique products:{' '}
          <strong className="text-slate-700">
            {formatNumber(summary?.totalProducts)}
          </strong>
        </span>

        <span>
          Registered warehouses:{' '}
          <strong className="text-slate-700">
            {formatNumber(summary?.totalWarehouses)}
          </strong>
        </span>
      </div>

      {/* Inventory table container */}

      <section className="
        rounded-xl border border-slate-200
        bg-white shadow-sm
      ">

        {/* Filters */}

        <div className="
          space-y-3 border-b
          border-slate-200 p-4
        ">
          <div className="
            flex flex-col gap-3
            xl:flex-row xl:items-center
          ">
            <div className="min-w-0 flex-1">
              <SearchInput
                value={search}
                placeholder="Search product, SKU or barcode..."
                onChange={value => {
                  setSearch(value)
                  setPage(1)
                }}
              />
            </div>

            <div className="
              flex flex-wrap items-center gap-2
            ">
              <Button
                variant="secondary"
                disabled={tableLoading}
                onClick={refreshInventory}
              >
                <RefreshCw
                  size={16}
                  className={
                    tableLoading ? 'animate-spin' : ''
                  }
                />
                Refresh
              </Button>

              <Button
                variant="ghost"
                onClick={resetFilters}
              >
                Clear filters
              </Button>
            </div>
          </div>

          <div className="
            grid grid-cols-1 gap-3
            sm:grid-cols-2 lg:grid-cols-3
          ">

            {/* Warehouse filter */}

            {canManage && !optionsError ? (
              <select
                aria-label="Filter by warehouse"
                value={warehouseId}
                onChange={event => {
                  setWarehouseId(event.target.value)
                  setPage(1)
                }}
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
            ) : (
              <input
                aria-label="Filter by warehouse ID"
                placeholder="Warehouse ID (optional)"
                type="number"
                min="1"
                step="1"
                value={
                  warehouseId === 'all'
                    ? ''
                    : warehouseId
                }
                onChange={event => {
                  setWarehouseId(
                    event.target.value || 'all'
                  )
                  setPage(1)
                }}
                className={selectClass}
              />
            )}

            {/* Category filter */}

            {canManage && !optionsError ? (
              <select
                aria-label="Filter by category"
                value={categoryId}
                onChange={event => {
                  setCategoryId(event.target.value)
                  setPage(1)
                }}
                className={selectClass}
              >
                <option value="all">
                  All categories
                </option>

                {categories.map(category => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                    {!category.isActive
                      ? ' (Inactive)'
                      : ''}
                  </option>
                ))}
              </select>
            ) : (
              <input
                aria-label="Filter by category ID"
                placeholder="Category ID (optional)"
                type="number"
                min="1"
                step="1"
                value={
                  categoryId === 'all'
                    ? ''
                    : categoryId
                }
                onChange={event => {
                  setCategoryId(
                    event.target.value || 'all'
                  )
                  setPage(1)
                }}
                className={selectClass}
              />
            )}

            {/* Stock status filter */}

            <select
              aria-label="Filter by stock status"
              value={stockStatus}
              onChange={event => {
                setStockStatus(event.target.value)
                setPage(1)
              }}
              className={selectClass}
            >
              <option value="all">
                All stock levels
              </option>

              <option value="in_stock">
                In stock
              </option>

              <option value="low_stock">
                Low stock
              </option>

              <option value="out_of_stock">
                Out of stock
              </option>
            </select>
          </div>

          {optionsError && (
            <div className="
              flex items-center gap-2
              rounded-lg bg-amber-50
              p-3 text-xs text-amber-700
            ">
              <AlertCircle
                size={16}
                className="shrink-0"
              />

              {optionsError}. You can still filter by ID.
            </div>
          )}
        </div>

        {/* Table and error state */}

        {loadError && !tableLoading ? (
          <div className="
            flex min-h-64 flex-col
            items-center justify-center
            gap-3 p-6 text-center
          ">
            <AlertCircle
              size={36}
              className="text-red-400"
            />

            <p className="font-medium text-slate-800">
              Unable to load inventory
            </p>

            <p className="text-sm text-slate-500">
              {loadError}
            </p>

            <Button
              variant="secondary"
              onClick={refreshInventory}
            >
              Try again
            </Button>
          </div>
        ) : (
          <>
            <InventoryTable
              inventory={inventory}
              loading={tableLoading}
              canManage={canManage}
              onEditMinimumStock={
                handleEditMinimumStock
              }
            />

            <Pagination
              {...pagination}
              disabled={tableLoading}
              onPageChange={setPage}
              onLimitChange={value => {
                setLimit(Number(value))
                setPage(1)
              }}
            />
          </>
        )}
      </section>

      {/* Registration modal */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Register inventory"
        description="
          Register an existing product
          in a warehouse.
        "
        busy={saving}
      >
        {formOpen && (
          <InventoryForm
            onSubmit={handleRegister}
            onCancel={closeForm}
            loading={saving}
            serverError={formError}
          />
        )}
      </Modal>

      {/* Minimum stock modal */}

      <Modal
        open={Boolean(selectedInventory)}
        onClose={closeForm}
        title="Update minimum stock"
        description="
          Configure the minimum stock threshold.
        "
        busy={saving}
      >
        {selectedInventory && (
          <MinimumStockForm
            key={selectedInventory.id}
            inventory={selectedInventory}
            onSubmit={handleUpdateMinimumStock}
            onCancel={closeForm}
            loading={saving}
            serverError={formError}
          />
        )}
      </Modal>

    </div>
  )
}

export default InventoryPage
