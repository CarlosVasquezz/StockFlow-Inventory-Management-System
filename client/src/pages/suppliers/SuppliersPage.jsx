
import {
  useState,
  useCallback
} from 'react'

import {
  Truck,
  CircleCheck,
  Archive,
  Plus,
  Search,
  LoaderCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'
import Modal from '../../components/common/Modal'

import SupplierForm from '../../components/suppliers/SupplierForm'
import SupplierTable from '../../components/suppliers/SupplierTable'
import SupplierProductsModal from '../../components/suppliers/SupplierProductsModal'

import useApiQuery from '../../hooks/useApiQuery'
import { useDebounce } from '../../hooks/useDebounce'

import * as SupplierService from '../../services/supplier.service'

const getError = (error) =>
  error.response?.data?.message ||
  error.message ||
  'An unexpected error occurred'

const SuppliersPage = () => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const [formOpen, setFormOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)
  const [statusSupplier, setStatusSupplier] = useState(null)
  const [productsSupplier, setProductsSupplier] = useState(null)

  const [submitting, setSubmitting] = useState(false)

  const debouncedSearch = useDebounce(search, 350)

  const loadSuppliers = useCallback(
    (signal) =>
      SupplierService.getSuppliers(
        {
          page,
          limit,
          search: debouncedSearch,
          status
        },
        signal
      ),
    [page, limit, debouncedSearch, status]
  )

  const {
    data,
    loading,
    error,
    refetch
  } = useApiQuery(loadSuppliers)

  const suppliers = data?.suppliers ?? []
  const summary = data?.summary
  const pagination = data?.pagination

  const openCreateForm = () => {
    setEditingSupplier(null)
    setFormOpen(true)
  }

  const openEditForm = (supplier) => {
    setEditingSupplier(supplier)
    setFormOpen(true)
  }

  const closeForm = () => {
    if (submitting) return

    setFormOpen(false)
    setEditingSupplier(null)
  }

  const handleSave = async (formData) => {
    if (submitting) return

    setSubmitting(true)

    try {
      if (editingSupplier) {
        await SupplierService.updateSupplier(
          editingSupplier.id,
          formData
        )

        toast.success('Supplier updated successfully')
      } else {
        await SupplierService.createSupplier(formData)

        toast.success('Supplier created successfully')

        setPage(1)
      }

      setFormOpen(false)
      setEditingSupplier(null)

      refetch()
    } catch (error) {
      toast.error(getError(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async () => {
    if (!statusSupplier || submitting) return

    setSubmitting(true)

    try {
      const updated =
        await SupplierService.changeSupplierStatus(
          statusSupplier.id,
          !statusSupplier.isActive
        )

      toast.success(
        updated.isActive
          ? 'Supplier reactivated successfully'
          : 'Supplier deactivated successfully'
      )

      if (
        status !== 'all' &&
        suppliers.length === 1 &&
        page > 1
      ) {
        setPage((previous) => previous - 1)
      }

      setStatusSupplier(null)

      refetch()
    } catch (error) {
      toast.error(getError(error))
    } finally {
      setSubmitting(false)
    }
  }

  const resetFilters = () => {
    setSearch('')
    setStatus('all')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage suppliers and purchasing relationships."
      >
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
        >
          <Plus size={18} />
          Add supplier
        </button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total suppliers"
          value={summary?.total ?? '—'}
          description="Registered suppliers"
          icon={Truck}
          variant="emerald"
        />

        <StatCard
          title="Active suppliers"
          value={summary?.active ?? '—'}
          description="Available for purchasing"
          icon={CircleCheck}
          variant="blue"
        />

        <StatCard
          title="Inactive suppliers"
          value={summary?.inactive ?? '—'}
          description="Currently unavailable"
          icon={Archive}
          variant="amber"
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              aria-label="Search suppliers"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder="Search name, contact, email..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value)
                setPage(1)
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              aria-label="Rows per page"
              value={limit}
              onChange={(event) => {
                setLimit(Number(event.target.value))
                setPage(1)
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20">
            <LoaderCircle
              size={30}
              className="animate-spin text-emerald-600"
            />

            <p className="text-sm text-slate-500">
              Loading suppliers...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <AlertCircle
              size={36}
              className="text-red-500"
            />

            <h3 className="font-semibold text-slate-800">
              Unable to load suppliers
            </h3>

            <p className="text-sm text-slate-500">
              {getError(error)}
            </p>

            <button
              type="button"
              onClick={refetch}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white"
            >
              Try again
            </button>
          </div>
        ) : suppliers.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <div className="rounded-2xl bg-slate-100 p-4">
              <Truck
                size={32}
                className="text-slate-400"
              />
            </div>

            <h3 className="font-semibold text-slate-800">
              No suppliers found
            </h3>

            <p className="text-sm text-slate-500">
              {search || status !== 'all'
                ? 'Try adjusting your search or filters.'
                : 'Get started by adding your first supplier.'}
            </p>

            <button
              type="button"
              onClick={
                search || status !== 'all'
                  ? resetFilters
                  : openCreateForm
              }
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              {search || status !== 'all'
                ? 'Clear filters'
                : 'Add supplier'}
            </button>
          </div>
        ) : (
          <SupplierTable
            suppliers={suppliers}
            onEdit={openEditForm}
            onStatusChange={setStatusSupplier}
            onManageProducts={setProductsSupplier}
          />
        )}

        {!loading && !error && pagination && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
            <p className="text-sm text-slate-500">
              Showing{' '}
              {pagination.total === 0
                ? 0
                : (page - 1) * limit + 1}
              {' '}to{' '}
              {Math.min(page * limit, pagination.total)}
              {' '}of {pagination.total} suppliers
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() =>
                  setPage((previous) => previous - 1)
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-500 disabled:opacity-30"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="px-2 text-sm text-slate-600">
                {page} /{' '}
                {Math.max(1, pagination.totalPages)}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  setPage((previous) => previous + 1)
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-500 disabled:opacity-30"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      {formOpen && (
        <Modal
          open
          busy={submitting}
          title={
            editingSupplier
              ? 'Edit supplier'
              : 'Add supplier'
          }
          onClose={closeForm}
        >
          <SupplierForm
            key={editingSupplier?.id ?? 'new'}
            supplier={editingSupplier}
            onSubmit={handleSave}
            onCancel={closeForm}
            submitting={submitting}
          />
        </Modal>
      )}

      {statusSupplier && (
        <Modal
          open
          busy={submitting}
          title={
            statusSupplier.isActive
              ? 'Deactivate supplier'
              : 'Reactivate supplier'
          }
          onClose={() => {
            if (!submitting) setStatusSupplier(null)
          }}
        >
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div
                className={`rounded-xl p-3 ${
                  statusSupplier.isActive
                    ? 'bg-amber-50 text-amber-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {statusSupplier.isActive
                  ? <Archive size={24} />
                  : <CircleCheck size={24} />}
              </div>

              <div>
                <p className="font-semibold text-slate-800">
                  {statusSupplier.name}
                </p>

                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {statusSupplier.isActive
                    ? 'This supplier will become inactive. Existing product associations will be preserved, but new associations and price updates will be disabled.'
                    : 'This supplier will become active and available for product associations again.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setStatusSupplier(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleStatusChange}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 ${
                  statusSupplier.isActive
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {submitting
                  ? 'Processing...'
                  : statusSupplier.isActive
                    ? 'Deactivate supplier'
                    : 'Reactivate supplier'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {productsSupplier && (
        <SupplierProductsModal
          key={productsSupplier.id}
          supplier={productsSupplier}
          onClose={() => setProductsSupplier(null)}
          onChanged={refetch}
        />
      )}
    </div>
  )
}

export default SuppliersPage
