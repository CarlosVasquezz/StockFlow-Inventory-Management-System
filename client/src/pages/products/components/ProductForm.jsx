
import { useState } from 'react'

import {
  Image,
  TriangleAlert,
  LoaderCircle
} from 'lucide-react'

import {
  formatCurrency,
  calculateProfit,
  calculateMargin,
  formatPercentage
} from '../../../utils/formatters'

const inputClass = `
  w-full rounded-lg border border-slate-300
  bg-white px-3 py-2.5 text-sm text-slate-900
  outline-none transition
  focus:border-emerald-500
  focus:ring-2 focus:ring-emerald-500/20
  disabled:bg-slate-100
`

const moneyPattern = /^\d{1,10}(\.\d{1,2})?$/

const isValidImageUrl = (value) => {
  if (!value.trim()) return true

  try {
    const url = new URL(value)

    return (
      ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

function FormField({
  label,
  required,
  error,
  htmlFor,
  children
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-slate-700"
      >
        {label}

        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      {children}

      {error && (
        <p className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default function ProductForm({
  product = null,
  categories = [],
  onSubmit,
  onCancel,
  isSubmitting = false
}) {
  const [form, setForm] = useState(() => ({
    name: product?.name ?? '',
    sku: product?.sku ?? '',
    barcode: product?.barcode ?? '',
    categoryId: String(product?.categoryId ?? ''),
    description: product?.description ?? '',
    costPrice: String(product?.costPrice ?? ''),
    salePrice: String(product?.salePrice ?? ''),
    imageUrl: product?.imageUrl ?? ''
  }))

  const [errors, setErrors] = useState({})
  const [failedImage, setFailedImage] = useState(null)

  const isEditing = Boolean(product)

  const availableCategories = categories.filter(
    (category) =>
      category.isActive ||
      category.id === product?.categoryId
  )

  const validPrices =
    moneyPattern.test(form.costPrice) &&
    moneyPattern.test(form.salePrice)

  const profit = validPrices
    ? calculateProfit(
        form.costPrice,
        form.salePrice
      )
    : null

  const margin = validPrices
    ? calculateMargin(
        form.costPrice,
        form.salePrice
      )
    : null

  const previewUrl = form.imageUrl.trim()

  const canPreview =
    previewUrl &&
    isValidImageUrl(previewUrl) &&
    failedImage !== previewUrl

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))

    setErrors((previous) => ({
      ...previous,
      [name]: undefined
    }))
  }

  const validateForm = () => {
    const nextErrors = {}

    if (!form.name.trim()) {
      nextErrors.name = 'Product name is required'
    } else if (form.name.trim().length > 150) {
      nextErrors.name = 'Maximum 150 characters'
    }

    if (!form.sku.trim()) {
      nextErrors.sku = 'SKU is required'
    } else if (form.sku.trim().length > 50) {
      nextErrors.sku = 'Maximum 50 characters'
    }

    if (form.barcode.trim().length > 100) {
      nextErrors.barcode = 'Maximum 100 characters'
    }

    if (
      !availableCategories.some(
        (category) =>
          String(category.id) === form.categoryId
      )
    ) {
      nextErrors.categoryId =
        'Select a valid category'
    }

    if (form.description.trim().length > 2000) {
      nextErrors.description =
        'Maximum 2000 characters'
    }

    if (!moneyPattern.test(form.costPrice)) {
      nextErrors.costPrice =
        'Enter a valid non-negative amount'
    }

    if (!moneyPattern.test(form.salePrice)) {
      nextErrors.salePrice =
        'Enter a valid non-negative amount'
    }

    if (
      form.imageUrl.trim().length > 500 ||
      !isValidImageUrl(form.imageUrl)
    ) {
      nextErrors.imageUrl =
        'Enter a valid HTTP or HTTPS URL'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting || !validateForm()) return

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      barcode: form.barcode.trim() || null,
      categoryId: Number(form.categoryId),
      description: form.description.trim() || null,
      costPrice: form.costPrice,
      salePrice: form.salePrice,
      imageUrl: form.imageUrl.trim() || null
    }

    await onSubmit(payload)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6"
    >
      {/* General information */}

      <section className="space-y-4">
        <h3 className="font-semibold text-slate-900">
          General information
        </h3>

        <FormField
          label="Product name"
          htmlFor="product-name"
          required
          error={errors.name}
        >
          <input
            id="product-name"
            name="name"
            value={form.name}
            onChange={handleChange}
            maxLength={150}
            disabled={isSubmitting}
            placeholder="Enter product name"
            className={inputClass}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="SKU"
            htmlFor="product-sku"
            required
            error={errors.sku}
          >
            <input
              id="product-sku"
              name="sku"
              value={form.sku}
              onChange={handleChange}
              maxLength={50}
              disabled={isSubmitting}
              placeholder="PRD-001"
              className={`${inputClass} uppercase`}
            />
          </FormField>

          <FormField
            label="Barcode"
            htmlFor="product-barcode"
            error={errors.barcode}
          >
            <input
              id="product-barcode"
              name="barcode"
              value={form.barcode}
              onChange={handleChange}
              maxLength={100}
              disabled={isSubmitting}
              placeholder="Optional"
              className={inputClass}
            />
          </FormField>
        </div>

        <FormField
          label="Category"
          htmlFor="product-category"
          required
          error={errors.categoryId}
        >
          <select
            id="product-category"
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            disabled={isSubmitting}
            className={inputClass}
          >
            <option value="">
              Select a category
            </option>

            {availableCategories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
                {!category.isActive && ' (Inactive)'}
              </option>
            ))}
          </select>
        </FormField>

        {!availableCategories.length && (
          <p className="text-xs text-amber-600">
            Create an active category before
            registering a product.
          </p>
        )}

        <FormField
          label="Description"
          htmlFor="product-description"
          error={errors.description}
        >
          <textarea
            id="product-description"
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={2000}
            rows={3}
            disabled={isSubmitting}
            placeholder="Enter product description..."
            className={`${inputClass} resize-y`}
          />

          <p className="text-right text-xs text-slate-400">
            {form.description.length}/2000
          </p>
        </FormField>
      </section>

      {/* Pricing */}

      <section className="space-y-4 border-t border-slate-200 pt-5">
        <h3 className="font-semibold text-slate-900">
          Pricing
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Purchase price ($)"
            htmlFor="product-cost"
            required
            error={errors.costPrice}
          >
            <input
              id="product-cost"
              name="costPrice"
              type="text"
              inputMode="decimal"
              value={form.costPrice}
              onChange={handleChange}
              disabled={isSubmitting}
              placeholder="0.00"
              className={inputClass}
            />
          </FormField>

          <FormField
            label="Selling price ($)"
            htmlFor="product-sale"
            required
            error={errors.salePrice}
          >
            <input
              id="product-sale"
              name="salePrice"
              type="text"
              inputMode="decimal"
              value={form.salePrice}
              onChange={handleChange}
              disabled={isSubmitting}
              placeholder="0.00"
              className={inputClass}
            />
          </FormField>
        </div>

        <div
          className={`grid grid-cols-2 gap-4 rounded-lg p-4 ${
            profit !== null && profit < 0
              ? 'bg-red-50'
              : 'bg-emerald-50'
          }`}
        >
          <div>
            <p className="text-xs text-slate-600">
              Gross profit
            </p>

            <p
              className={`mt-1 text-xl font-semibold ${
                profit !== null && profit < 0
                  ? 'text-red-600'
                  : 'text-emerald-700'
              }`}
            >
              {formatCurrency(profit)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-600">
              Gross margin
            </p>

            <p className="mt-1 text-xl font-semibold text-slate-800">
              {formatPercentage(margin)}
            </p>
          </div>
        </div>

        {profit !== null && profit < 0 && (
          <div className="flex items-start gap-2 text-sm text-amber-700">
            <TriangleAlert
              size={18}
              className="shrink-0"
            />

            Selling price is below purchase price.
          </div>
        )}
      </section>

      {/* Product image */}

      <section className="space-y-4 border-t border-slate-200 pt-5">
        <h3 className="font-semibold text-slate-900">
          Product image
        </h3>

        <div className="flex h-40 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
          {canPreview ? (
            <img
              key={previewUrl}
              src={previewUrl}
              alt="Product preview"
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedImage(previewUrl)
              }
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <Image size={32} />

              <span className="text-xs">
                Image preview
              </span>
            </div>
          )}
        </div>

        {previewUrl &&
          failedImage === previewUrl && (
            <p className="text-xs text-amber-600">
              Unable to load image preview.
            </p>
          )}

        <FormField
          label="Image URL"
          htmlFor="product-image"
          error={errors.imageUrl}
        >
          <input
            id="product-image"
            name="imageUrl"
            value={form.imageUrl}
            onChange={handleChange}
            maxLength={500}
            disabled={isSubmitting}
            placeholder="https://example.com/product.jpg"
            className={inputClass}
          />
        </FormField>
      </section>

      {/* Form actions */}

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            isSubmitting ||
            !availableCategories.length
          }
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {isSubmitting && (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          )}

          {isSubmitting
            ? 'Saving...'
            : isEditing
              ? 'Save changes'
              : 'Create product'}
        </button>
      </div>
    </form>
  )
}
