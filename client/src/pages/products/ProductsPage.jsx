
import { useEffect, useState } from 'react'

import {
  Plus,
  Package,
  CircleCheck,
  Archive,
  RefreshCw,
  PackageSearch,
  TriangleAlert
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'

import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import SearchInput from '../../components/common/SearchInput'
import Pagination from '../../components/common/Pagination'

import ProductForm from './components/ProductForm'
import ProductTable from './components/ProductTable'

import { useDebounce } from '../../hooks/useDebounce'
import { useAuth } from '../../hooks/useAuth'

import { getErrorMessage } from '../../utils/getErrorMessage'

import {
  getProducts,
  createProduct,
  updateProduct,
  changeProductStatus
} from '../../services/product.service'

import {
  getCategoryOptions
} from '../../services/category.service'

const initialSummary = {
  total: 0,
  active: 0,
  inactive: 0
}

const initialPagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
}

const selectClass = `
  rounded-lg border border-slate-300
  bg-white px-3 py-2.5 text-sm
  text-slate-700 outline-none
  focus:border-emerald-500
  focus:ring-2 focus:ring-emerald-500/20
`

export default function ProductsPage() {
  const { user } = useAuth()
  const canManageProducts = ['admin', 'manager'].includes(
    user?.role
  )

  // API data

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])

  const [summary, setSummary] = useState(
    initialSummary
  )

  const [pagination, setPagination] = useState(
    initialPagination
  )

  // Filters

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [categoryId, setCategoryId] = useState('all')

  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const debouncedSearch = useDebounce(search, 400)

  // Request state

  const [isLoading, setIsLoading] = useState(true)

  const [categoriesLoading, setCategoriesLoading] =
    useState(canManageProducts)

  const [isSubmitting, setIsSubmitting] =
    useState(false)

  const [error, setError] = useState('')
  const [categoriesError, setCategoriesError] =
    useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  // Modal state

  const [isFormOpen, setIsFormOpen] =
    useState(false)

  const [selectedProduct, setSelectedProduct] =
    useState(null)

  const [statusProduct, setStatusProduct] =
    useState(null)

  // Load category options

  useEffect(() => {
    if (!canManageProducts) {
      return undefined
    }

    const controller = new AbortController()

    const loadCategories = async () => {
      setCategoriesLoading(true)
      setCategoriesError('')

      try {
        const data = await getCategoryOptions(
          controller.signal
        )

        if (!controller.signal.aborted) {
          setCategories(data)
        }
      } catch (error) {
        if (controller.signal.aborted) return

        setCategoriesError(
          getErrorMessage(error)
        )
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false)
        }
      }
    }

    loadCategories()

    return () => controller.abort()
  }, [refreshKey, canManageProducts])

  // Load products

  useEffect(() => {
    // Wait until the search has been debounced.
    if (search !== debouncedSearch) return

    const controller = new AbortController()

    const loadProducts = async () => {
      setIsLoading(true)
      setError('')

      try {
        const data = await getProducts({
          page,
          limit,
          search: debouncedSearch,
          status,
          categoryId,
          signal: controller.signal
        })

        if (controller.signal.aborted) return

        const lastPage = Math.max(
          1,
          data.pagination.totalPages
        )

        // Recover when a filtered page no longer exists.
        if (page > lastPage) {
          setPage(lastPage)
          return
        }

        setProducts(data.products)
        setSummary(data.summary)
        setPagination(data.pagination)
      } catch (error) {
        if (controller.signal.aborted) return

        setError(getErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadProducts()

    return () => controller.abort()
  }, [
    search,
    debouncedSearch,
    status,
    categoryId,
    page,
    limit,
    refreshKey
  ])

  // Refresh

  const refresh = () => {
    setRefreshKey((previous) => previous + 1)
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

  const handleCategoryChange = (event) => {
    setCategoryId(event.target.value)
    setPage(1)
  }

  const handleLimitChange = (value) => {
    setLimit(Number(value))
    setPage(1)
  }

  const resetFilters = () => {
    setSearch('')
    setStatus('all')
    setCategoryId('all')
    setPage(1)
  }

  // Form handlers

  const handleCreate = () => {
    setSelectedProduct(null)
    setIsFormOpen(true)
  }

  const handleEdit = (product) => {
    setSelectedProduct(product)
    setIsFormOpen(true)
  }

  const handleCloseForm = () => {
    if (isSubmitting) return

    setIsFormOpen(false)
    setSelectedProduct(null)
  }

  const handleSave = async (data) => {
    if (isSubmitting) return

    setIsSubmitting(true)

    try {
      const response = selectedProduct
        ? await updateProduct(
            selectedProduct.id,
            data
          )
        : await createProduct(data)

      toast.success(response.message)

      setIsFormOpen(false)
      setSelectedProduct(null)

      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Status handlers

  const handleToggleStatus = (product) => {
    setStatusProduct(product)
  }

  const handleConfirmStatus = async () => {
    if (!statusProduct || isSubmitting) return

    setIsSubmitting(true)

    try {
      const response = await changeProductStatus(
        statusProduct.id,
        !statusProduct.isActive
      )

      toast.success(response.message)

      setStatusProduct(null)

      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const hasFilters =
    search !== '' ||
    status !== 'all' ||
    categoryId !== 'all'

  const isSearching =
    search !== debouncedSearch

  const tableLoading =
    isLoading || isSearching

  return (
    <div className="space-y-6">
      {/* Page header */}

      <PageHeader
        title="Products"
        description="Manage your product catalog and pricing."
      >
        {canManageProducts && (
          <Button
            onClick={handleCreate}
            disabled={
              categoriesLoading ||
              Boolean(categoriesError)
            }
          >
            <Plus size={18} />
            Add product
          </Button>
        )}
      </PageHeader>

      {/* Statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total products"
          value={summary.total}
          icon={Package}
        />

        <StatCard
          title="Active products"
          value={summary.active}
          icon={CircleCheck}
        />

        <StatCard
          title="Inactive products"
          value={summary.inactive}
          icon={Archive}
        />
      </div>

      {/* Category request error */}

      {categoriesError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4"
        >
          <div className="flex items-center gap-2 text-sm text-amber-700">
            <TriangleAlert size={18} />

            Unable to load categories.
            {` ${categoriesError}`}
          </div>

          <button
            type="button"
            onClick={refresh}
            className="text-sm font-medium text-amber-800 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Product list */}

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Filters */}

        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 xl:flex-row xl:items-center">
          <div className="min-w-0 flex-1">
            <SearchInput
              value={search}
              onChange={handleSearchChange}
              placeholder="Search name, SKU or barcode..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canManageProducts && (
              <select
                aria-label="Filter by category"
                value={categoryId}
                onChange={handleCategoryChange}
                disabled={categoriesLoading}
                className={selectClass}
              >
                <option value="all">
                  All categories
                </option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                    {!category.isActive &&
                      ' (Inactive)'}
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Filter by status"
              value={status}
              onChange={handleStatusChange}
              className={selectClass}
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

            <button
              type="button"
              onClick={refresh}
              disabled={tableLoading}
              title="Refresh products"
              aria-label="Refresh products"
              className="rounded-lg border border-slate-300 p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={
                  tableLoading
                    ? 'animate-spin'
                    : ''
                }
              />
            </button>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Error, loading or table */}

        {error && !tableLoading ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 px-6 py-14 text-center"
          >
            <TriangleAlert
              size={36}
              className="text-red-500"
            />

            <h3 className="font-semibold text-slate-900">
              Unable to load products
            </h3>

            <p className="text-sm text-slate-500">
              {error}
            </p>

            <Button onClick={refresh}>
              Try again
            </Button>
          </div>
        ) : !tableLoading &&
          products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
            <PackageSearch
              size={44}
              className="text-slate-300"
            />

            <h3 className="font-semibold text-slate-900">
              No products found
            </h3>

            <p className="text-sm text-slate-500">
              {hasFilters
                ? 'Try changing your search or filters.'
                : canManageProducts
                  ? 'Create your first product to get started.'
                  : 'No products are available yet.'}
            </p>

            {hasFilters ? (
              <Button onClick={resetFilters}>
                Clear filters
              </Button>
            ) : canManageProducts ? (
              <Button
                onClick={handleCreate}
                disabled={
                  categoriesLoading ||
                  Boolean(categoriesError)
                }
              >
                <Plus size={16} />
                Add product
              </Button>
            ) : null}
          </div>
        ) : (
          <ProductTable
            products={products}
            isLoading={tableLoading}
            canManage={canManageProducts}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
          />
        )}

        {/* Pagination */}

        {!error &&
          !tableLoading &&
          pagination.total > 0 && (
            <div className="border-t border-slate-200 p-4">
              <Pagination
                page={pagination.page}
                limit={pagination.limit}
                total={pagination.total}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
                onLimitChange={handleLimitChange}
              />
            </div>
          )}
      </section>

      {/* Create / Edit modal */}

      <Modal
        open={isFormOpen}
        onClose={handleCloseForm}
        busy={isSubmitting}
        title={
          selectedProduct
            ? 'Edit product'
            : 'Add product'
        }
      >
        {isFormOpen && (
          <ProductForm
            key={selectedProduct?.id ?? 'new'}
            product={selectedProduct}
            categories={categories}
            onSubmit={handleSave}
            onCancel={handleCloseForm}
            isSubmitting={isSubmitting}
          />
        )}
      </Modal>

      {/* Status confirmation */}

      <ConfirmDialog
        open={Boolean(statusProduct)}
        title={
          statusProduct?.isActive
            ? 'Deactivate product'
            : 'Reactivate product'
        }
        description={
          statusProduct?.isActive
            ? `Are you sure you want to deactivate "${statusProduct.name}"? The product will remain in the system.`
            : `Are you sure you want to reactivate "${statusProduct?.name}"?`
        }
        confirmText={
          statusProduct?.isActive
            ? 'Deactivate'
            : 'Reactivate'
        }
        variant={
          statusProduct?.isActive
            ? 'danger'
            : 'primary'
        }
        loading={isSubmitting}
        onConfirm={handleConfirmStatus}
        onClose={() => {
          if (!isSubmitting) {
            setStatusProduct(null)
          }
        }}
      />
    </div>
  )
}
