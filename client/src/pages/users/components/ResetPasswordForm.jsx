
import { useState } from 'react'

import {
  KeyRound,
  AlertTriangle,
  AlertCircle
} from 'lucide-react'

import Button from '../../../components/common/Button'

import PasswordInput from './PasswordInput'

import {
  validatePassword
} from '../../../utils/user'

const ResetPasswordForm = ({
  user,
  onSubmit,
  onCancel,
  loading = false,
  serverError = ''
}) => {
  const [password, setPassword] = useState('')

  const [confirmPassword, setConfirmPassword] = useState('')

  const [errors, setErrors] = useState({})

  const handleSubmit = async event => {
    event.preventDefault()

    if (loading) return

    const validationErrors = {}

    const passwordError = validatePassword(password)

    if (passwordError) {
      validationErrors.password = passwordError
    }

    if (password !== confirmPassword) {
      validationErrors.confirmPassword =
        'Passwords do not match.'
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    await onSubmit(password)
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
          <KeyRound size={22} />
        </div>

        <div className="min-w-0">
          <p className="break-words text-sm font-semibold text-slate-800">
            {user.fullName}
          </p>

          <p className="break-all text-xs text-slate-500">
            {user.email}
          </p>
        </div>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />

          {serverError}
        </div>
      )}

      <PasswordInput
        label="New password"
        value={password}
        onChange={value => {
          setPassword(value)

          setErrors(previous => ({
            ...previous,
            password: ''
          }))
        }}
        error={errors.password}
        disabled={loading}
        showRequirements
      />

      <PasswordInput
        label="Confirm new password"
        name="confirmPassword"
        value={confirmPassword}
        onChange={value => {
          setConfirmPassword(value)

          setErrors(previous => ({
            ...previous,
            confirmPassword: ''
          }))
        }}
        error={errors.confirmPassword}
        disabled={loading}
      />

      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        <AlertTriangle size={18} className="shrink-0" />

        <div>
          <p className="font-semibold">
            Important security notice
          </p>

          <p className="mt-1">
            The previous password will no longer work.
            Existing sessions may remain active until
            their tokens expire.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-4">
        <Button
          type="button"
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
          <KeyRound size={16} />

          Reset password
        </Button>
      </div>
    </form>
  )
}

export default ResetPasswordForm
