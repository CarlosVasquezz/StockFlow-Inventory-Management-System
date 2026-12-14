
import { useState } from 'react'

import {
  MapPin,
  Info,
  AlertCircle
} from 'lucide-react'

import Button from '../../../components/common/Button'

const WarehouseForm = ({
  warehouse = null,
  onSubmit,
  onCancel,
  loading = false,
  serverError = ''
}) => {
  const [form, setForm] = useState({
    name: warehouse?.name ?? '',
    location: warehouse?.location ?? '',
    description: warehouse?.description ?? ''
  })

  const [errors, setErrors] = useState({})

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setErrors(previous => ({
      ...previous,
      [name]: ''
    }))
  }

  const validate = () => {
    const nextErrors = {}

    const name = form.name.trim()
    const location = form.location.trim()
    const description = form.description.trim()

    if (!name) {
      nextErrors.name =
        'Warehouse name is required'
    } else if (name.length > 100) {
      nextErrors.name =
        'Name cannot exceed 100 characters'
    }

    if (location.length > 255) {
      nextErrors.location =
        'Location cannot exceed 255 characters'
    }

    if (description.length > 1000) {
      nextErrors.description =
        'Description cannot exceed 1000 characters'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (loading || !validate()) {
      return
    }

    await onSubmit({
      name: form.name.trim(),
      location: form.location.trim() || null,
      description:
        form.description.trim() || null
    })
  }

  const inputClass = (field) => `
    w-full rounded-lg border bg-white
    px-3 py-2.5 text-sm text-slate-800
    placeholder:text-slate-400
    outline-none transition
    focus:border-emerald-500
    focus:ring-2 focus:ring-emerald-500/20
    disabled:bg-slate-50
    disabled:cursor-not-allowed
    ${
      errors[field]
        ? 'border-red-500'
        : 'border-slate-200'
    }
  `

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      {serverError && (
        <div
          role="alert"
          className="
            flex items-start gap-2 rounded-lg
            border border-red-200 bg-red-50
            p-3 text-sm text-red-700
          "
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          <span>{serverError}</span>
        </div>
      )}

      {/* Warehouse name */}

      <div>
        <label
          htmlFor="warehouse-name"
          className="
            mb-1.5 block text-sm
            font-medium text-slate-700
          "
        >
          Warehouse name
          <span className="ml-1 text-red-500">
            *
          </span>
        </label>

        <input
          id="warehouse-name"
          name="name"
          type="text"
          value={form.name}
          onChange={handleChange}
          maxLength={100}
          disabled={loading}
          placeholder="e.g. Main Warehouse"
          aria-required="true"
          aria-invalid={Boolean(errors.name)}
          aria-describedby="warehouse-name-help"
          className={inputClass('name')}
        />

        <div
          id="warehouse-name-help"
          className="
            mt-1 flex justify-between
            gap-2 text-xs
          "
        >
          <span className="text-red-600">
            {errors.name}
          </span>

          <span className="text-slate-400">
            {form.name.length}/100
          </span>
        </div>
      </div>

      {/* Location */}

      <div>
        <label
          htmlFor="warehouse-location"
          className="
            mb-1.5 block text-sm
            font-medium text-slate-700
          "
        >
          Location
        </label>

        <div className="relative">
          <MapPin
            size={18}
            className="
              pointer-events-none absolute
              left-3 top-3 text-slate-400
            "
          />

          <input
            id="warehouse-location"
            name="location"
            type="text"
            value={form.location}
            onChange={handleChange}
            maxLength={255}
            disabled={loading}
            placeholder="e.g. San Salvador, El Salvador"
            aria-invalid={Boolean(errors.location)}
            aria-describedby="warehouse-location-help"
            className={`
              ${inputClass('location')}
              pl-10
            `}
          />
        </div>

        <div
          id="warehouse-location-help"
          className="
            mt-1 flex justify-between
            gap-2 text-xs
          "
        >
          <span className="text-red-600">
            {errors.location}
          </span>

          <span className="text-slate-400">
            {form.location.length}/255
          </span>
        </div>
      </div>

      {/* Description */}

      <div>
        <label
          htmlFor="warehouse-description"
          className="
            mb-1.5 block text-sm
            font-medium text-slate-700
          "
        >
          Description
        </label>

        <textarea
          id="warehouse-description"
          name="description"
          value={form.description}
          onChange={handleChange}
          maxLength={1000}
          disabled={loading}
          rows={4}
          placeholder="
            Describe the purpose of this warehouse...
          "
          aria-invalid={Boolean(errors.description)}
          aria-describedby="warehouse-description-help"
          className={`
            ${inputClass('description')}
            resize-y
          `}
        />

        <div
          id="warehouse-description-help"
          className="
            mt-1 flex justify-between
            gap-2 text-xs
          "
        >
          <span className="text-red-600">
            {errors.description}
          </span>

          <span className="text-slate-400">
            {form.description.length}/1000
          </span>
        </div>
      </div>

      {/* Inventory information */}

      <div
        className="
          flex items-start gap-3 rounded-lg
          border border-blue-100
          bg-blue-50 p-3
        "
      >
        <Info
          size={19}
          className="
            mt-0.5 shrink-0 text-blue-600
          "
        />

        <div>
          <p
            className="
              text-sm font-medium text-blue-800
            "
          >
            Inventory management
          </p>

          <p className="mt-1 text-xs text-blue-700">
            Stock quantities will be managed
            through Inventory and Stock Movements.
          </p>
        </div>
      </div>

      {/* Current inventory - edit mode */}

      {warehouse && (
        <div
          className="
            grid grid-cols-2 gap-3 rounded-lg
            border border-slate-200
            bg-slate-50 p-4
          "
        >
          <div>
            <p className="text-xs text-slate-500">
              Registered products
            </p>

            <p
              className="
                mt-1 text-xl font-semibold
                text-slate-800
              "
            >
              {warehouse.productCount}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Total stock units
            </p>

            <p
              className="
                mt-1 text-xl font-semibold
                text-slate-800
              "
            >
              {warehouse.totalUnits}
            </p>
          </div>
        </div>
      )}

      {/* Actions */}

      <div
        className="
          flex flex-wrap justify-end gap-3
          border-t border-slate-200 pt-4
        "
      >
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
          {
            warehouse
              ? 'Save changes'
              : 'Create warehouse'
          }
        </Button>
      </div>
    </form>
  )
}

export default WarehouseForm
