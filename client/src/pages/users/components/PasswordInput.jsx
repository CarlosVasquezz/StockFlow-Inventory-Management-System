
import { useId, useState } from 'react'

import {
  LockKeyhole,
  Eye,
  EyeOff,
  Check,
  Circle
} from 'lucide-react'

import {
  getPasswordByteLength
} from '../../../utils/user'

const PasswordInput = ({
  label = 'Password',
  name = 'password',
  value = '',
  onChange,
  error = '',
  disabled = false,
  showRequirements = false,
  placeholder = 'Enter password'
}) => {
  const inputId = useId()

  const [visible, setVisible] = useState(false)

  const characterCount = Array.from(value).length

  const byteLength = getPasswordByteLength(value)

  const requirements = [
    {
      label: 'At least 12 characters',
      valid: characterCount >= 12
    },
    {
      label: 'Maximum 72 bytes',
      valid: value.length > 0 && byteLength <= 72
    },
    {
      label: 'Contains non-whitespace characters',
      valid: Boolean(value.trim())
    }
  ]

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label} *
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id={inputId}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={event => onChange(event.target.value)}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="new-password"
          spellCheck={false}
          autoCapitalize="none"
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${inputId}-error` : undefined
          }
          className={`
            w-full rounded-lg border bg-white
            py-2.5 pl-10 pr-11 text-sm
            text-slate-800 outline-none
            transition-colors
            disabled:bg-slate-50
            ${error
              ? 'border-red-400 focus:ring-2 focus:ring-red-100'
              : 'border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'
            }
          `}
        />

        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible(current => !current)}
          aria-label={
            visible ? 'Hide password' : 'Show password'
          }
          aria-pressed={visible}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          {visible ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>

      {error && (
        <p
          id={`${inputId}-error`}
          className="mt-1.5 text-xs text-red-600"
        >
          {error}
        </p>
      )}

      {showRequirements && (
        <div className="mt-3 space-y-1.5">
          {requirements.map(requirement => (
            <div
              key={requirement.label}
              className={`
                flex items-center gap-2 text-xs
                ${requirement.valid
                  ? 'text-emerald-600'
                  : 'text-slate-500'
                }
              `}
            >
              {requirement.valid ? (
                <Check size={14} />
              ) : (
                <Circle size={12} />
              )}

              {requirement.label}
            </div>
          ))}

          <p className="pt-1 text-xs text-slate-400">
            {characterCount} characters · {byteLength}/72 bytes
          </p>
        </div>
      )}
    </div>
  )
}

export default PasswordInput
