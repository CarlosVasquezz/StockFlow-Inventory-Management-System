
import {
  Pencil,
  UserCheck,
  UserX,
  KeyRound,
  LockKeyhole
} from 'lucide-react'

import DataTable from '../../../components/common/DataTable'

import StatusBadge from '../../../components/common/StatusBadge'

import RoleBadge from './RoleBadge'

import {
  getInitials,
  getRoleConfig
} from '../../../utils/user'

import {
  formatDate
} from '../../../utils/formatters'

const UserTable = ({
  users = [],
  loading = false,
  busy = false,
  currentUserId,
  activeAdmins = 0,
  onEdit,
  onChangeStatus,
  onResetPassword
}) => {
  const actionClass = `
    inline-flex h-8 w-8 items-center
    justify-center rounded-lg
    transition-colors
    disabled:cursor-not-allowed
    disabled:opacity-40
  `

  const columns = [
    {
      key: 'fullName',
      label: 'User',

      render: user => {
        const isCurrentUser =
          Number(user.id) === Number(currentUserId)

        const config = getRoleConfig(user.role)

        return (
          <div className="flex min-w-56 items-center gap-3">
            <div
              className={`
                flex h-10 w-10 shrink-0 items-center
                justify-center rounded-full
                text-sm font-semibold
                ${config.iconClass}
              `}
            >
              {getInitials(user.fullName)}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-800">
                  {user.fullName}
                </span>

                {isCurrentUser && (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                    You
                  </span>
                )}
              </div>

              <p className="mt-0.5 break-all text-xs text-slate-500">
                {user.email}
              </p>
            </div>
          </div>
        )
      }
    },

    {
      key: 'role',
      label: 'Role',

      render: user => (
        <RoleBadge role={user.role} />
      )
    },

    {
      key: 'isActive',
      label: 'Status',

      render: user => (
        <StatusBadge active={user.isActive} />
      )
    },

    {
      key: 'createdAt',
      label: 'Created at',

      render: user => (
        <span className="whitespace-nowrap text-sm text-slate-500">
          {formatDate(user.createdAt)}
        </span>
      )
    },

    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',

      render: user => {
        const isCurrentUser =
          Number(user.id) === Number(currentUserId)

        const isLastAdmin =
          user.role === 'admin' &&
          user.isActive &&
          activeAdmins <= 1

        const statusLocked =
          isCurrentUser || isLastAdmin

        const statusTitle = isCurrentUser
          ? 'You cannot deactivate your own account'
          : isLastAdmin
            ? 'The last administrator cannot be deactivated'
            : user.isActive
              ? 'Deactivate user'
              : 'Activate user'

        return (
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              title="Edit user"
              aria-label={`Edit ${user.fullName}`}
              disabled={busy}
              onClick={() => onEdit(user)}
              className={`${actionClass} text-slate-500 hover:bg-slate-100 hover:text-slate-800`}
            >
              <Pencil size={16} />
            </button>

            <button
              type="button"
              title={
                isCurrentUser
                  ? 'Use account settings to change your own password'
                  : 'Reset password'
              }
              aria-label={`Reset password for ${user.fullName}`}
              disabled={busy || isCurrentUser}
              onClick={() => onResetPassword(user)}
              className={`${actionClass} text-amber-600 hover:bg-amber-50`}
            >
              <KeyRound size={16} />
            </button>

            <button
              type="button"
              title={statusTitle}
              aria-label={statusTitle}
              disabled={busy || statusLocked}
              onClick={() => onChangeStatus(user)}
              className={`
                ${actionClass}
                ${statusLocked
                  ? 'text-slate-400'
                  : user.isActive
                    ? 'text-red-500 hover:bg-red-50'
                    : 'text-emerald-600 hover:bg-emerald-50'
                }
              `}
            >
              {statusLocked ? (
                <LockKeyhole size={16} />
              ) : user.isActive ? (
                <UserX size={16} />
              ) : (
                <UserCheck size={16} />
              )}
            </button>
          </div>
        )
      }
    }
  ]

  return (
    <DataTable
      columns={columns}
      data={users}
      loading={loading}
      emptyTitle="No users found"
      emptyDescription="Try changing your search or filter criteria."
    />
  )
}

export default UserTable
