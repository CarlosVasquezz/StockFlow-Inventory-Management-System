
import { useState } from 'react'
import {
  Building2,
  UserRound,
  Mail,
  Phone,
  MapPin,
  LoaderCircle
} from 'lucide-react'

const fields = [
  {
    name: 'name',
    label: 'Supplier name',
    placeholder: 'Tech Distribution SV',
    icon: Building2,
    maxLength: 150,
    required: true
  },
  {
    name: 'contactName',
    label: 'Contact person',
    placeholder: 'Daniel Martinez',
    icon: UserRound,
    maxLength: 150
  },
  {
    name: 'email',
    label: 'Email address',
    placeholder: 'sales@example.com',
    icon: Mail,
    type: 'email',
    maxLength: 150
  },
  {
    name: 'phone',
    label: 'Phone number',
    placeholder: '+503 2200-0101',
    icon: Phone,
    type: 'tel',
    maxLength: 30
  }
]

const SupplierForm = ({
  supplier,
  onSubmit,
  onCancel,
  submitting = false
}) => {
  const [form, setForm] = useState({
    name: supplier?.name ?? '',
    contactName: supplier?.contactName ?? '',
    email: supplier?.email ?? '',
    phone: supplier?.phone ?? '',
    address: supplier?.address ?? ''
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
    const nextErrors = {}

    if (!form.name.trim()) {
      nextErrors.name = 'Supplier name is required'
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim()
      )
    ) {
      nextErrors.email = 'Enter a valid email address'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (submitting || !validate()) return

    await onSubmit({
      name: form.name.trim(),
      contactName: form.contactName.trim() || null,
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      address: form.address.trim() || null
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((field) => {
          const Icon = field.icon

          return (
            <div key={field.name}>
              <label
                htmlFor={`supplier-${field.name}`}
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                {field.label}

                {field.required && (
                  <span className="ml-1 text-red-500">
                    *
                  </span>
                )}
              </label>

              <div className="relative">
                <Icon
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  id={`supplier-${field.name}`}
                  name={field.name}
                  type={field.type || 'text'}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  maxLength={field.maxLength}
                  required={field.required}
                  disabled={submitting}
                  aria-invalid={Boolean(errors[field.name])}
                  className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 ${
                    errors[field.name]
                      ? 'border-red-400'
                      : 'border-slate-200 focus:border-emerald-500'
                  }`}
                />
              </div>

              {errors[field.name] && (
                <p className="mt-1 text-xs text-red-600">
                  {errors[field.name]}
                </p>
              )}
            </div>
          )
        })}
      </div>

      <div>
        <label
          htmlFor="supplier-address"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Address
        </label>

        <div className="relative">
          <MapPin
            size={18}
            className="absolute left-3 top-3 text-slate-400"
          />

          <textarea
            id="supplier-address"
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Enter supplier address"
            rows={3}
            maxLength={255}
            disabled={submitting}
            className="w-full resize-none rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <p className="mt-1 text-right text-xs text-slate-400">
          {form.address.length}/255
        </p>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {submitting && (
            <LoaderCircle
              size={16}
              className="animate-spin"
            />
          )}

          {submitting
            ? 'Saving...'
            : supplier
              ? 'Save changes'
              : 'Create supplier'}
        </button>
      </div>
    </form>
  )
}

export default SupplierForm
