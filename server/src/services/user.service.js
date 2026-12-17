import bcrypt from 'bcryptjs'

import * as userModel from '../models/user.model.js'
import * as roleModel from '../models/role.model.js'

import AppError from '../utils/AppError.js'

import {
  validateId,
  validateRequiredString,
  validatePagination
} from '../utils/validators.js'

import {
  withTransaction
} from '../utils/transaction.js'

const ALLOWED_ROLES = [
  'admin',
  'manager',
  'operator'
]

const ALLOWED_STATUS = [
  'all',
  'active',
  'inactive'
]

const BCRYPT_ROUNDS = 12

const validateEmail = value => {
  const email = validateRequiredString(
    value,
    'Email',
    150
  ).toLowerCase()

  const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!emailPattern.test(email)) {
    throw new AppError(
      'Invalid email address',
      400
    )
  }

  return email
}

const validatePassword = password => {
  if (typeof password !== 'string') {
    throw new AppError(
      'Password is required',
      400
    )
  }

  if (
    Array.from(password).length < 12 ||
    !password.trim()
  ) {
    throw new AppError(
      'Password must contain at least 12 characters',
      400
    )
  }

  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new AppError(
      'Password must not exceed 72 bytes',
      400
    )
  }

  return password
}

const validateRole = role => {
  if (!ALLOWED_ROLES.includes(role)) {
    throw new AppError(
      'Invalid user role',
      400
    )
  }

  return role
}

const validateUserData = (data = {}) => ({
  fullName: validateRequiredString(
    data.fullName,
    'Full name',
    150
  ),

  email: validateEmail(data.email),

  role: validateRole(data.role)
})

const handleDatabaseError = error => {
  if (error.code === 'ER_DUP_ENTRY') {
    throw new AppError(
      'A user with this email already exists',
      409
    )
  }

  if (
    error.code === 'ER_LOCK_DEADLOCK' ||
    error.code === 'ER_LOCK_WAIT_TIMEOUT'
  ) {
    throw new AppError(
      'The operation could not be completed. Please try again.',
      503
    )
  }

  throw error
}

const withAdminTransaction = async (
  actorId,
  callback
) => {
  try {
    return await withTransaction(
      async connection => {
        const adminRole =
          await roleModel.lockAdminRole(connection)

        if (!adminRole) {
          throw new AppError(
            'Administrator role is not configured',
            500
          )
        }

        const actor =
          await userModel.findUserForUpdate(
            actorId,
            connection
          )

        if (!actor || !actor.isActive) {
          throw new AppError(
            'Unauthorized',
            401
          )
        }

        if (actor.roleId !== adminRole.id) {
          throw new AppError(
            'Forbidden',
            403
          )
        }

        return callback(
          connection,
          adminRole,
          actor
        )
      }
    )
  } catch (error) {
    handleDatabaseError(error)
  }
}

export const getUsers = async (query = {}) => {
  const {
    page,
    limit,
    offset
  } = validatePagination(query)

  const {
    search = '',
    role = 'all',
    status = 'all'
  } = query

  if (
    typeof search !== 'string' ||
    search.length > 100
  ) {
    throw new AppError(
      'Invalid search parameter',
      400
    )
  }

  if (
    role !== 'all' &&
    !ALLOWED_ROLES.includes(role)
  ) {
    throw new AppError(
      'Invalid role filter',
      400
    )
  }

  if (!ALLOWED_STATUS.includes(status)) {
    throw new AppError(
      'Invalid status filter',
      400
    )
  }

  const [result, summary] = await Promise.all([
    userModel.findAllUsers({
      search: search.trim(),
      role,
      status,
      limit,
      offset
    }),

    userModel.getUsersSummary()
  ])

  return {
    users: result.users,

    summary,

    pagination: {
      page,
      limit,
      total: result.total,
      totalPages: Math.ceil(
        result.total / limit
      )
    }
  }
}

export const getUserById = async value => {
  const id = validateId(value)

  const user =
    await userModel.findPublicUserById(id)

  if (!user) {
    throw new AppError(
      'User not found',
      404
    )
  }

  return user
}

export const getRoles = async () => {
  const roles = await roleModel.findAll()

  return roles.filter(
    role => ALLOWED_ROLES.includes(role.name)
  )
}

export const createUser = async (
  data,
  actorId
) => {
  const {
    fullName,
    email,
    role
  } = validateUserData(data)

  const password = validatePassword(
    data.password
  )

  const passwordHash = await bcrypt.hash(
    password,
    BCRYPT_ROUNDS
  )

  return withAdminTransaction(
    actorId,
    async connection => {
      const selectedRole =
        await roleModel.findByName(
          role,
          connection
        )

      if (!selectedRole) {
        throw new AppError(
          'Role not found',
          400
        )
      }

      const [result] = await connection.execute(`
        INSERT INTO users (
          full_name,
          email,
          password_hash,
          role_id,
          is_active
        )
        VALUES (?, ?, ?, ?, 1)
      `, [
        fullName,
        email,
        passwordHash,
        selectedRole.id
      ])

      return userModel.findPublicUserById(
        result.insertId,
        connection
      )
    }
  )
}

export const updateUser = async (
  value,
  data,
  actorId
) => {
  const id = validateId(value)

  const {
    fullName,
    email,
    role
  } = validateUserData(data)

  return withAdminTransaction(
    actorId,
    async (
      connection,
      adminRole,
      actor
    ) => {
      const target =
        await userModel.findUserForUpdate(
          id,
          connection
        )

      if (!target) {
        throw new AppError(
          'User not found',
          404
        )
      }

      const selectedRole =
        await roleModel.findByName(
          role,
          connection
        )

      if (!selectedRole) {
        throw new AppError(
          'Role not found',
          400
        )
      }

      const roleChanged =
        target.roleId !== selectedRole.id

      if (
        target.id === actor.id &&
        roleChanged
      ) {
        throw new AppError(
          'You cannot change your own role',
          409
        )
      }

      const removesActiveAdmin =
        target.isActive &&
        target.roleId === adminRole.id &&
        selectedRole.id !== adminRole.id

      if (removesActiveAdmin) {
        const activeAdmins =
          await userModel.countActiveAdmins(
            adminRole.id,
            connection
          )

        if (activeAdmins <= 1) {
          throw new AppError(
            'The last active administrator cannot be removed',
            409
          )
        }
      }

      return userModel.updateUser(
        id,
        {
          fullName,
          email,
          roleId: selectedRole.id
        },
        connection
      )
    }
  )
}


export const changeUserStatus = async (
  value,
  isActive,
  actorId
) => {
  const id = validateId(value)

  if (typeof isActive !== 'boolean') {
    throw new AppError(
      'isActive must be a boolean',
      400
    )
  }

  return withAdminTransaction(
    actorId,
    async (
      connection,
      adminRole,
      actor
    ) => {
      const target =
        await userModel.findUserForUpdate(
          id,
          connection
        )

      if (!target) {
        throw new AppError(
          'User not found',
          404
        )
      }

      if (target.id === actor.id && !isActive) {
        throw new AppError(
          'You cannot deactivate your own account',
          409
        )
      }

      const removesActiveAdmin =
        target.isActive &&
        target.roleId === adminRole.id &&
        !isActive

      if (removesActiveAdmin) {
        const activeAdmins =
          await userModel.countActiveAdmins(
            adminRole.id,
            connection
          )

        if (activeAdmins <= 1) {
          throw new AppError(
            'The last active administrator cannot be deactivated',
            409
          )
        }
      }

      return userModel.updateUserStatus(
        id,
        isActive,
        connection
      )
    }
  )
}

export const resetUserPassword = async (
  value,
  newPassword,
  actorId
) => {
  const id = validateId(value)

  const password =
    validatePassword(newPassword)

  const passwordHash = await bcrypt.hash(
    password,
    BCRYPT_ROUNDS
  )

  return withAdminTransaction(
    actorId,
    async (connection, adminRole, actor) => {
      const target =
        await userModel.findUserForUpdate(
          id,
          connection
        )

      if (!target) {
        throw new AppError(
          'User not found',
          404
        )
      }

      if (target.id === actor.id) {
        throw new AppError(
          'Use the account password change feature to update your own password',
          409
        )
      }

      await userModel.updateUserPassword(
        id,
        passwordHash,
        connection
      )

      return {
        id: target.id
      }
    }
  )
}