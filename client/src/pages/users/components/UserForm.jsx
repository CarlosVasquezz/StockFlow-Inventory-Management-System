
import { useState } from 'react'

import {
  UserRound,
  Mail,
  AlertCircle,
  Info
} from 'lucide-react'

import Button from '../../../components/common/Button'

import RoleSelector from './RoleSelector'
import PasswordInput from './PasswordInput'

import {
  validateUserForm
} from '../../../utils/user'

const UserForm = ({
  user = null,
  roles = [],
  currentUserId,
  onSubmit,
  onCancel,
  loading = false,
  serverError = ''
}) => {
  const isEditing = Boolean(user)

  const isCurrentUser =
    isEditing &&
    Number(user.id) === Number(currentUserId)

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    role: user?.role || 'operator',
    password: '',
    confirmPassword: ''
  })

  const [errors, setErrors] = useState({})

  const updateField = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value
    }))

    setErrors(previous => ({
      ...previous,
      [field]: ''
    }))
  }

  const handleSubmit = async event => {
    event.preventDefault()

    if (loading) return

    const validationErrors = validateUserForm(
      form,
      isEditing
    )

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      role: isCurrentUser ? user.role : form.role
    }

    if (!isEditing) {
      payload.password = form.password
    }

    await onSubmit(payload)
  }

  const getInputClass = field => `
    w-full rounded-lg border bg-white
    py-2.5 pl-10 pr-3 text-sm
    text-slate-800 outline-none
    transition-colors disabled:bg-slate-50
    ${errors[field]
      ? 'border-red-400 focus:ring-2 focus:ring-red-100'
      : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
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
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />

          {serverError}
        </div>
      )}

      <div>
        <label
          htmlFor="user-full-name"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Full name *
        </label>

        <div className="relative">
          <UserRound
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="user-full-name"
            type="text"
            value={form.fullName}
            onChange={event =>
              updateField('fullName', event.target.value)
            }
            maxLength={150}
            disabled={loading}
            placeholder="Enter full name"
            autoComplete="off"
            aria-invalid={Boolean(errors.fullName)}
            className={getInputClass('fullName')}
          />
        </div>

        {errors.fullName && (
          <p className="mt-1.5 text-xs text-red-600">
            {errors.fullName}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="user-email"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Email address *
        </label>

        <div className="relative">
          <Mail
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="user-email"
            type="email"
            value={form.email}
            onChange={event =>
              updateField('email', event.target.value)
            }
            maxLength={150}
            disabled={loading}
            placeholder="user@example.com"
            autoComplete="off"
            aria-invalid={Boolean(errors.email)}
            className={getInputClass('email')}
          />
        </div>

        {errors.email && (
          <p className="mt-1.5 text-xs text-red-600">
            {errors.email}
          </p>
        )}
      </div>

      {!isEditing && (
        <>
          <PasswordInput
            value={form.password}
            onChange={value =>
              updateField('password', value)
            }
            error={errors.password}
            disabled={loading}
            showRequirements
          />

          <PasswordInput
            label="Confirm password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={value =>
              updateField('confirmPassword', value)
            }
            error={errors.confirmPassword}
            disabled={loading}
            placeholder="Confirm password"
          />
        </>
      )}

      <RoleSelector
        roles={roles}
        value={form.role}
        onChange={value => updateField('role', value)}
        disabled={loading}
        locked={isCurrentUser}
        error={errors.role}
      />

      <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-xs text-blue-700">
        <Info size={16} className="shrink-0" />

        {isEditing
          ? 'Account status and password are managed separately.'
          : 'The account will be active immediately after creation.'
        }
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
        <Button
          type="button"
          variant="secondary"
          disabled={loading}
          onClick={onCancel}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          loading={loading}
          disabled={roles.length === 0}
        >
          {isEditing ? 'Save changes' : 'Create user'}
        </Button>
      </div>
    </form>
  )
}

export default UserForm
