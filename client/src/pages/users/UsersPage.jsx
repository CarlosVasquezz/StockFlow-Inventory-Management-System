
import {
  useEffect,
  useRef,
  useState
} from 'react'

import {
  Users,
  UserCheck,
  UserX,
  ShieldCheck,
  UserPlus,
  RefreshCw,
  AlertCircle
} from 'lucide-react'

import toast from 'react-hot-toast'

import PageHeader from '../../components/common/PageHeader'
import StatCard from '../../components/common/StatCard'
import Button from '../../components/common/Button'
import SearchInput from '../../components/common/SearchInput'
import Pagination from '../../components/common/Pagination'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'

import UserForm from './components/UserForm'
import UserTable from './components/UserTable'
import ResetPasswordForm from './components/ResetPasswordForm'

import { useAuth } from '../../hooks/useAuth'
import { useDebounce } from '../../hooks/useDebounce'

import {
  getErrorMessage
} from '../../utils/getErrorMessage'

import {
  getRoleConfig
} from '../../utils/user'

import * as userService from '../../services/user.service'

const INITIAL_PAGINATION = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0
}

const FILTER_CLASS = `
  rounded-lg border border-slate-300
  bg-white px-3 py-2.5 text-sm
  text-slate-700 outline-none
  focus:border-emerald-500
  focus:ring-2 focus:ring-emerald-100
`

const UsersPage = () => {
  const { user: currentUser, logout } = useAuth()

  const [users, setUsers] = useState([])

  const [roles, setRoles] = useState([])

  const [summary, setSummary] = useState(null)

  const [pagination, setPagination] = useState(
    INITIAL_PAGINATION
  )

  const [search, setSearch] = useState('')

  const [roleFilter, setRoleFilter] = useState('all')

  const [statusFilter, setStatusFilter] = useState('all')

  const [page, setPage] = useState(1)

  const [limit, setLimit] = useState(10)

  const [loading, setLoading] = useState(true)

  const [rolesLoading, setRolesLoading] = useState(true)

  const [saving, setSaving] = useState(false)

  const [loadError, setLoadError] = useState('')

  const [rolesError, setRolesError] = useState('')

  const [formError, setFormError] = useState('')

  const [passwordError, setPasswordError] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  const [rolesRefreshKey, setRolesRefreshKey] = useState(0)

  const [formOpen, setFormOpen] = useState(false)

  const [selectedUser, setSelectedUser] = useState(null)

  const [statusUser, setStatusUser] = useState(null)

  const [passwordUser, setPasswordUser] = useState(null)

  const mutationLock = useRef(false)

  const debouncedSearch = useDebounce(search, 350)

  // ====================================================
  // LOAD AVAILABLE ROLES
  // ====================================================

  useEffect(() => {
    const controller = new AbortController()

    const loadRoles = async () => {
      setRolesLoading(true)
      setRolesError('')

      try {
        const data = await userService.getRoles(
          controller.signal
        )

        if (controller.signal.aborted) return

        setRoles(data)
      } catch (error) {
        if (
          controller.signal.aborted ||
          error.code === 'ERR_CANCELED'
        ) {
          return
        }

        setRolesError(
          getErrorMessage(error, 'Unable to load roles.')
        )
      } finally {
        if (!controller.signal.aborted) {
          setRolesLoading(false)
        }
      }
    }

    loadRoles()

    return () => controller.abort()
  }, [rolesRefreshKey])

  // ====================================================
  // LOAD USERS
  // ====================================================

  useEffect(() => {
    const controller = new AbortController()

    const loadUsers = async () => {
      setLoading(true)
      setLoadError('')

      try {
        const data = await userService.getUsers(
          {
            search: debouncedSearch.trim(),
            role: roleFilter,
            status: statusFilter,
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

        setUsers(data.users)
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
          getErrorMessage(error, 'Unable to load users.')
        )
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadUsers()

    return () => controller.abort()
  }, [
    debouncedSearch,
    roleFilter,
    statusFilter,
    page,
    limit,
    refreshKey
  ])

  // ====================================================
  // FILTER HANDLERS
  // ====================================================

  const handleSearchChange = value => {
    setSearch(value)
    setPage(1)
  }

  const handleRoleChange = value => {
    setRoleFilter(value)
    setPage(1)
  }

  const handleStatusFilterChange = value => {
    setStatusFilter(value)
    setPage(1)
  }

  const handleLimitChange = value => {
    setLimit(Number(value))
    setPage(1)
  }

  const refreshUsers = () => {
    setRefreshKey(previous => previous + 1)
  }

  // ====================================================
  // FORM HANDLERS
  // ====================================================

  const openCreateForm = () => {
    setSelectedUser(null)
    setFormError('')
    setFormOpen(true)
  }

  const openEditForm = user => {
    setSelectedUser(user)
    setFormError('')
    setFormOpen(true)
  }

  const closeForm = () => {
    if (mutationLock.current) return

    setFormOpen(false)
    setSelectedUser(null)
    setFormError('')
  }

  // ====================================================
  // CREATE AND UPDATE USER
  // ====================================================

  const handleSaveUser = async payload => {
    if (mutationLock.current) return

    mutationLock.current = true

    setSaving(true)
    setFormError('')

    try {
      if (selectedUser) {
        await userService.updateUser(
          selectedUser.id,
          payload
        )

        const isCurrentUser =
          Number(selectedUser.id) === Number(currentUser.id)

        if (isCurrentUser) {
          toast.success(
            'Profile updated. Please sign in again.'
          )

          setFormOpen(false)
          setSelectedUser(null)

          logout()

          return
        }

        toast.success('User updated successfully.')
      } else {
        await userService.createUser(payload)

        toast.success('User created successfully.')

        setPage(1)
      }

      setFormOpen(false)
      setSelectedUser(null)

      refreshUsers()
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          'Unable to save user.'
        )
      )

      if (
        error.response?.status === 409 ||
        error.response?.status === 404
      ) {
        refreshUsers()
      }
    } finally {
      mutationLock.current = false

      setSaving(false)
    }
  }

  // ====================================================
  // CHANGE ACCOUNT STATUS
  // ====================================================

  const requestStatusChange = user => {
    if (
      Number(user.id) === Number(currentUser.id)
    ) {
      toast.error(
        'You cannot deactivate your own account.'
      )

      return
    }

    if (
      user.role === 'admin' &&
      user.isActive &&
      (summary?.activeAdmins ?? 0) <= 1
    ) {
      toast.error(
        'The last administrator cannot be deactivated.'
      )

      return
    }

    setStatusUser(user)
  }

  const handleConfirmStatus = async () => {
    if (!statusUser || mutationLock.current) return

    mutationLock.current = true

    setSaving(true)

    try {
      const nextStatus = !statusUser.isActive

      await userService.updateUserStatus(
        statusUser.id,
        nextStatus
      )

      toast.success(
        nextStatus
          ? 'User activated successfully.'
          : 'User deactivated successfully.'
      )

      setStatusUser(null)

      refreshUsers()
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          'Unable to update user status.'
        )
      )

      if (
        error.response?.status === 409 ||
        error.response?.status === 404
      ) {
        setStatusUser(null)
        refreshUsers()
      }
    } finally {
      mutationLock.current = false

      setSaving(false)
    }
  }

  // ====================================================
  // RESET PASSWORD
  // ====================================================

  const openPasswordForm = user => {
    if (
      Number(user.id) === Number(currentUser.id)
    ) {
      toast.error(
        'You cannot reset your own password here.'
      )

      return
    }

    setPasswordError('')
    setPasswordUser(user)
  }

  const closePasswordForm = () => {
    if (mutationLock.current) return

    setPasswordUser(null)
    setPasswordError('')
  }

  const handleResetPassword = async newPassword => {
    if (!passwordUser || mutationLock.current) return

    mutationLock.current = true

    setSaving(true)
    setPasswordError('')

    try {
      await userService.resetUserPassword(
        passwordUser.id,
        newPassword
      )

      toast.success('Password reset successfully.')

      setPasswordUser(null)

      refreshUsers()
    } catch (error) {
      const uncertainResult =
        !error.response ||
        error.response.status >= 500

      setPasswordError(
        uncertainResult
          ? 'The result could not be confirmed. Verify the account before submitting another password reset.'
          : getErrorMessage(
              error,
              'Unable to reset password.'
            )
      )
    } finally {
      mutationLock.current = false

      setSaving(false)
    }
  }

  // ====================================================
  // DERIVED VALUES
  // ====================================================

  const searching = search !== debouncedSearch

  const isBusy = loading || saving || searching

  const canManageUsers =
    currentUser?.role === 'admin'

  const rolesUnavailable =
    rolesLoading ||
    Boolean(rolesError) ||
    roles.length === 0

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users Management"
        description="Manage user accounts, roles and access permissions."
      >
        {canManageUsers && (
          <Button
            onClick={openCreateForm}
            disabled={rolesUnavailable || saving}
          >
            <UserPlus size={18} />

            Add user
          </Button>
        )}
      </PageHeader>

      {/* Global statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total users"
          value={summary?.total ?? '—'}
          description="All registered accounts"
          icon={Users}
          variant="blue"
        />

        <StatCard
          title="Active users"
          value={summary?.active ?? '—'}
          description="Accounts with system access"
          icon={UserCheck}
          variant="emerald"
        />

        <StatCard
          title="Inactive users"
          value={summary?.inactive ?? '—'}
          description="Disabled accounts"
          icon={UserX}
          variant="amber"
        />

        <StatCard
          title="Active administrators"
          value={summary?.activeAdmins ?? '—'}
          description="Active system administrators"
          icon={ShieldCheck}
          variant="violet"
        />
      </div>

      {/* Role distribution */}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-slate-800">
            Role distribution
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Distribution across all registered accounts.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              role: 'admin',
              count: summary?.admins
            },
            {
              role: 'manager',
              count: summary?.managers
            },
            {
              role: 'operator',
              count: summary?.operators
            }
          ].map(item => {
            const config = getRoleConfig(item.role)

            const percentage = summary?.total
              ? (item.count / summary.total) * 100
              : 0

            const barClass = {
              admin: 'bg-violet-500',
              manager: 'bg-blue-500',
              operator: 'bg-emerald-500'
            }[item.role]

            return (
              <div
                key={item.role}
                className="rounded-lg border border-slate-200 p-3"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-600">
                    {config.label}
                  </span>

                  <span className="text-lg font-semibold text-slate-800">
                    {item.count ?? '—'}
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${barClass}`}
                    style={{
                      width: `${percentage}%`
                    }}
                  />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  {summary
                    ? `${percentage.toFixed(1)}% of total users`
                    : '—'
                  }
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Role loading error */}

      {rolesError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-2 text-sm text-amber-800">
            <AlertCircle size={18} className="shrink-0" />

            {rolesError}
          </div>

          <Button
            variant="secondary"
            onClick={() =>
              setRolesRefreshKey(previous => previous + 1)
            }
          >
            Retry
          </Button>
        </div>
      )}

      {/* Users table */}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <SearchInput
                value={search}
                onChange={handleSearchChange}
                placeholder="Search by name or email..."
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={roleFilter}
                onChange={event =>
                  handleRoleChange(event.target.value)
                }
                aria-label="Filter by role"
                className={FILTER_CLASS}
              >
                <option value="all">
                  All roles
                </option>

                <option value="admin">
                  Administrator
                </option>

                <option value="manager">
                  Manager
                </option>

                <option value="operator">
                  Operator
                </option>
              </select>

              <select
                value={statusFilter}
                onChange={event =>
                  handleStatusFilterChange(event.target.value)
                }
                aria-label="Filter by account status"
                className={FILTER_CLASS}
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
                disabled={isBusy}
                onClick={refreshUsers}
              >
                <RefreshCw
                  size={16}
                  className={loading ? 'animate-spin' : ''}
                />

                Refresh
              </Button>
            </div>
          </div>
        </div>

        {loadError ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle
              size={32}
              className="text-red-400"
            />

            <h3 className="font-semibold text-slate-800">
              Unable to load users
            </h3>

            <p className="text-sm text-slate-500">
              {loadError}
            </p>

            <Button
              variant="secondary"
              onClick={refreshUsers}
            >
              Try again
            </Button>
          </div>
        ) : (
          <>
            <UserTable
              users={users}
              loading={loading || searching}
              busy={saving}
              currentUserId={currentUser?.id}
              activeAdmins={summary?.activeAdmins ?? 0}
              onEdit={user => {
                if (!canManageUsers) return

                if (rolesUnavailable) {
                  toast.error(
                    'Role information is not available.'
                  )

                  return
                }

                openEditForm(user)
              }}
              onChangeStatus={user => {
                if (canManageUsers) {
                  requestStatusChange(user)
                }
              }}
              onResetPassword={user => {
                if (canManageUsers) {
                  openPasswordForm(user)
                }
              }}
            />

            <Pagination
              page={pagination.page}
              limit={pagination.limit}
              total={pagination.total}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
              onLimitChange={handleLimitChange}
              disabled={isBusy}
            />
          </>
        )}
      </section>

      {/* Create / Edit modal */}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={selectedUser ? 'Edit user' : 'Create user'}
        description={
          selectedUser
            ? 'Update user information and role assignment.'
            : 'Create a new account and assign access permissions.'
        }
        busy={saving}
      >
        {formOpen && (
          <UserForm
            key={selectedUser?.id ?? 'new'}
            user={selectedUser}
            roles={roles}
            currentUserId={currentUser?.id}
            onSubmit={handleSaveUser}
            onCancel={closeForm}
            loading={saving}
            serverError={formError}
          />
        )}
      </Modal>

      {/* Status confirmation */}

      <ConfirmDialog
        open={Boolean(statusUser)}
        title={
          statusUser?.isActive
            ? 'Deactivate user'
            : 'Activate user'
        }
        description={
          statusUser?.isActive
            ? `Are you sure you want to deactivate ${statusUser.fullName}? They will lose access to the system. Their movement history will be preserved.`
            : `Are you sure you want to activate ${statusUser?.fullName ?? 'this user'}? They will regain access to the system.`
        }
        confirmText={
          statusUser?.isActive
            ? 'Deactivate'
            : 'Activate'
        }
        variant={
          statusUser?.isActive
            ? 'danger'
            : 'primary'
        }
        loading={saving}
        onClose={() => {
          if (!mutationLock.current) {
            setStatusUser(null)
          }
        }}
        onConfirm={handleConfirmStatus}
      />

      {/* Reset password modal */}

      <Modal
        open={Boolean(passwordUser)}
        onClose={closePasswordForm}
        title="Reset password"
        description="Set a new password for this user account."
        busy={saving}
      >
        {passwordUser && (
          <ResetPasswordForm
            key={passwordUser.id}
            user={passwordUser}
            onSubmit={handleResetPassword}
            onCancel={closePasswordForm}
            loading={saving}
            serverError={passwordError}
          />
        )}
      </Modal>
    </div>
  )
}

export default UsersPage
