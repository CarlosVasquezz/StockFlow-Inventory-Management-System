
import { useState } from 'react'

import Button from '../../../components/common/Button'

const CategoryForm = ({
  category = null,
  onSubmit,
  onCancel,
  loading = false,
  serverError = ''
}) => {
  const [form, setForm] = useState({
    name: category?.name || '',
    description: category?.description || ''
  })

  const [errors, setErrors] = useState({})

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))

    setErrors((previous) => ({
      ...previous,
      [name]: ''
    }))
  }

  const validate = () => {
    const validationErrors = {}

    if (!form.name.trim()) {
      validationErrors.name =
        'Category name is required'
    } else if (form.name.trim().length > 100) {
      validationErrors.name =
        'Name cannot exceed 100 characters'
    }

    if (form.description.trim().length > 1000) {
      validationErrors.description =
        'Description cannot exceed 1000 characters'
    }

    setErrors(validationErrors)

    return Object.keys(validationErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (loading || !validate()) return

    await onSubmit({
      name: form.name.trim(),
      description: form.description.trim() || null
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      {/* Category name */}
      <div>
        <label
          htmlFor="category-name"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Category name
          <span className="ml-1 text-red-500">*</span>
        </label>

        <input
          id="category-name"
          name="name"
          value={form.name}
          onChange={handleChange}
          maxLength={100}
          placeholder="e.g. Electronics"
          disabled={loading}
          required
          aria-invalid={Boolean(errors.name)}
          aria-describedby={
            errors.name ? 'category-name-error' : undefined
          }
          className={`
            w-full rounded-lg border px-4 py-3
            text-sm outline-none transition
            focus:ring-2
            ${errors.name
              ? 'border-red-400 focus:ring-red-100'
              : 'border-slate-300 focus:border-emerald-500 focus:ring-emerald-100'}
          `}
        />

        <div className="mt-1 flex justify-between gap-2">

          <span
            id="category-name-error"
            className="text-xs text-red-600"
          >
            {errors.name}
          </span>

          <span className="text-xs text-slate-400">
            {form.name.length} / 100
          </span>

        </div>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="category-description"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Description
        </label>

        <textarea
          id="category-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={4}
          maxLength={1000}
          disabled={loading}
          placeholder="Enter a category description..."
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description
              ? 'category-description-error'
              : undefined
          }
          className="
            w-full resize-y rounded-lg border
            border-slate-300 px-4 py-3 text-sm
            outline-none focus:border-emerald-500
            focus:ring-2 focus:ring-emerald-100
          "
        />

        <div className="mt-1 flex justify-between gap-2">

          <span
            id="category-description-error"
            className="text-xs text-red-600"
          >
            {errors.description}
          </span>

          <span className="text-xs text-slate-400">
            {form.description.length} / 1000
          </span>

        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">

        <Button
          variant="secondary"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={loading}
        >
          {category
            ? 'Save changes'
            : 'Create category'}
        </Button>

      </div>

    </form>
  )
}

export default CategoryForm
