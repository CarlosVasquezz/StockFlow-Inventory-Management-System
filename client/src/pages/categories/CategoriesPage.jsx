
import { useEffect, useState } from 'react'

import {
  Plus,
  Layers,
  CheckCircle2,
  Archive,
  AlertCircle,
  RefreshCw
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import SearchInput from '../../components/common/SearchInput'
import Pagination from '../../components/common/Pagination'

import CategoryForm from './components/CategoryForm'
import CategoryTable from './components/CategoryTable'

import { useDebounce } from '../../hooks/useDebounce'
import { getErrorMessage } from '../../utils/getErrorMessage'

import * as categoryService from '../../services/category.service'

const CategoriesPage = () => {
  // Data
  const [categories, setCategories] = useState([])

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

  const debouncedSearch = useDebounce(search, 350)

  // Request states
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  // Modal states
  const [formOpen, setFormOpen] = useState(false)

  const [selectedCategory, setSelectedCategory] =
    useState(null)

  const [statusCategory, setStatusCategory] =
    useState(null)

  // Fetch categories
  useEffect(() => {
    const controller = new AbortController()

    const loadCategories = async () => {
      setLoading(true)
      setLoadError('')

      try {
        const data = await categoryService.getCategories(
          {
            search: debouncedSearch.trim(),
            status,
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

        setCategories(data.categories)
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
            'Unable to load categories.'
          )
        )

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadCategories()

    return () => controller.abort()

  }, [
    debouncedSearch,
    status,
    page,
    limit,
    refreshKey
  ])

  // Refresh data
  const refreshCategories = () => {
    setRefreshKey((previous) => previous + 1)
  }

  // Filters
  const handleSearchChange = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleStatusChange = (event) => {
    setStatus(event.target.value)
    setPage(1)
  }

  const handleLimitChange = (value) => {
    setLimit(value)
    setPage(1)
  }

  // Open create modal
  const handleCreate = () => {
    setSelectedCategory(null)
    setFormError('')
    setFormOpen(true)
  }

  // Open edit modal
  const handleEdit = (category) => {
    setSelectedCategory(category)
    setFormError('')
    setFormOpen(true)
  }

  const closeForm = () => {
    if (saving) return

    setFormOpen(false)
    setSelectedCategory(null)
    setFormError('')
  }

  // Create or update
  const handleSave = async (data) => {
    if (saving) return

    setSaving(true)
    setFormError('')

    try {
      if (selectedCategory) {
        await categoryService.updateCategory(
          selectedCategory.id,
          data
        )

        toast.success(
          'Category updated successfully'
        )
      } else {
        await categoryService.createCategory(data)

        toast.success(
          'Category created successfully'
        )
      }

      setFormOpen(false)
      setSelectedCategory(null)

      refreshCategories()

    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          'Unable to save category.'
        )
      )

    } finally {
      setSaving(false)
    }
  }

  // Activate or deactivate
  const handleConfirmStatus = async () => {
    if (!statusCategory || saving) return

    setSaving(true)

    try {
      const nextStatus = !statusCategory.isActive

      await categoryService.updateCategoryStatus(
        statusCategory.id,
        nextStatus
      )

      toast.success(
        nextStatus
          ? 'Category reactivated successfully'
          : 'Category deactivated successfully'
      )

      setStatusCategory(null)

      refreshCategories()

    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          'Unable to update category status.'
        )
      )

    } finally {
      setSaving(false)
    }
  }

  const stats = [
    {
      title: 'Total categories',
      value: summary?.total ?? '—',
      description: 'Registered categories',
      icon: Layers,
      variant: 'blue'
    },
    {
      title: 'Active categories',
      value: summary?.active ?? '—',
      description: 'Available for products',
      icon: CheckCircle2,
      variant: 'emerald'
    },
    {
      title: 'Inactive categories',
      value: summary?.inactive ?? '—',
      description: 'Archived categories',
      icon: Archive,
      variant: 'amber'
    }
  ]

  return (
    <div>

      {/* Page header */}
      <PageHeader
        title="Categories"
        description="Organize and manage your product categories."
      >
        <Button onClick={handleCreate}>
          <Plus size={18} />
          Add category
        </Button>
      </PageHeader>

      {/* Summary */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">

        {stats.map((stat) => (
          <StatCard
            key={stat.title}
            {...stat}
          />
        ))}

      </div>

      {/* Main table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        {/* Filters */}
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">

          <SearchInput
            value={search}
            onChange={handleSearchChange}
            placeholder="Search categories..."
          />

          <div className="flex items-center gap-3">

            <select
              value={status}
              onChange={handleStatusChange}
              aria-label="Filter categories by status"
              className="
                flex-1 rounded-lg border border-slate-300
                bg-white px-3 py-2.5 text-sm
                text-slate-600 sm:flex-none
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

            <Button
              variant="secondary"
              onClick={refreshCategories}
              disabled={loading}
              aria-label="Refresh categories"
              title="Refresh categories"
            >
              <RefreshCw size={17} />
            </Button>

          </div>

        </div>

        {/* Error state */}
        {loadError ? (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">

            <AlertCircle
              size={36}
              className="text-red-500"
            />

            <p
              role="alert"
              className="mt-4 text-sm text-slate-600"
            >
              {loadError}
            </p>

            <Button
              variant="secondary"
              onClick={refreshCategories}
              className="mt-5"
            >
              Try again
            </Button>

          </div>
        ) : (
          <>
            <CategoryTable
              categories={categories}
              loading={loading}
              onEdit={handleEdit}
              onChangeStatus={setStatusCategory}
            />

            <Pagination
              {...pagination}
              disabled={loading}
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
          selectedCategory
            ? 'Edit category'
            : 'Add category'
        }
        description={
          selectedCategory
            ? 'Update the category information.'
            : 'Create a new category to organize your products.'
        }
      >
        {formOpen && (
          <CategoryForm
            key={selectedCategory?.id ?? 'new'}
            category={selectedCategory}
            onSubmit={handleSave}
            onCancel={closeForm}
            loading={saving}
            serverError={formError}
          />
        )}
      </Modal>

      {/* Status confirmation */}
      <ConfirmDialog
        open={Boolean(statusCategory)}
        loading={saving}
        title={
          statusCategory?.isActive
            ? 'Deactivate category?'
            : 'Reactivate category?'
        }
        description={
          statusCategory?.isActive
            ? `Are you sure you want to deactivate "${statusCategory.name}"? Existing product records will be preserved.`
            : `Reactivate "${statusCategory?.name || ''}" and make it available again.`
        }
        confirmText={
          statusCategory?.isActive
            ? 'Deactivate'
            : 'Reactivate'
        }
        variant={
          statusCategory?.isActive
            ? 'danger'
            : 'primary'
        }
        onClose={() => {
          if (!saving) setStatusCategory(null)
        }}
        onConfirm={handleConfirmStatus}
      />

    </div>
  )
}

export default CategoriesPage
