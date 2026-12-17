
import { useId } from 'react'

import {
  ShieldCheck,
  BriefcaseBusiness,
  Package,
  CheckCircle2,
  Circle,
  Check,
  LockKeyhole
} from 'lucide-react'

import { getRoleConfig } from '../../../utils/user'

const ROLE_ICONS = {
  admin: ShieldCheck,
  manager: BriefcaseBusiness,
  operator: Package
}

const RoleSelector = ({
  roles = [],
  value,
  onChange,
  disabled = false,
  locked = false,
  error = ''
}) => {
  const groupName = useId()

  const selectedRole = getRoleConfig(value)

  return (
    <fieldset disabled={disabled}>
      <legend className="mb-2 text-sm font-medium text-slate-700">
        Assign role *
      </legend>

      {locked && (
        <div className="mb-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          <LockKeyhole size={16} className="shrink-0" />

          You cannot change your own administrator role.
        </div>
      )}

      <div className="space-y-2">
        {roles.map(role => {
          const config = getRoleConfig(role.name)

          const Icon = ROLE_ICONS[role.name] || ShieldCheck

          const selected = value === role.name

          return (
            <label
              key={role.id}
              className={`
                flex items-center gap-3 rounded-xl
                border p-3 transition-colors
                ${selected
                  ? 'border-emerald-500 bg-emerald-50/50'
                  : 'border-slate-200 bg-white hover:border-slate-300'
                }
                ${locked || disabled
                  ? 'cursor-not-allowed opacity-70'
                  : 'cursor-pointer'
                }
              `}
            >
              <input
                type="radio"
                name={groupName}
                value={role.name}
                checked={selected}
                disabled={locked || disabled}
                onChange={() => onChange(role.name)}
                className="sr-only peer"
              />

              <div
                className={`
                  flex h-10 w-10 shrink-0 items-center
                  justify-center rounded-lg
                  peer-focus-visible:ring-2
                  peer-focus-visible:ring-emerald-500
                  ${config.iconClass}
                `}
              >
                <Icon size={20} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800">
                  {config.label}
                </p>

                <p className="mt-0.5 text-xs text-slate-500">
                  {config.description}
                </p>
              </div>

              {selected ? (
                <CheckCircle2
                  size={20}
                  className="shrink-0 text-emerald-600"
                />
              ) : (
                <Circle
                  size={20}
                  className="shrink-0 text-slate-300"
                />
              )}
            </label>
          )
        })}
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      )}

      {selectedRole.permissions.length > 0 && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Included permissions
          </p>

          <div className="space-y-1.5">
            {selectedRole.permissions.map(permission => (
              <div
                key={permission}
                className="flex items-center gap-2 text-xs text-slate-600"
              >
                <Check
                  size={14}
                  className="shrink-0 text-emerald-600"
                />

                {permission}
              </div>
            ))}
          </div>
        </div>
      )}
    </fieldset>
  )
}

export default RoleSelector
