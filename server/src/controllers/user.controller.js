import * as userService from '../services/user.service.js'

export const getUsers = async (req, res) => {
  const data = await userService.getUsers(
    req.query
  )

  res.status(200).json({
    success: true,
    data
  })
}

export const getUserById = async (req, res) => {
  const data = await userService.getUserById(
    req.params.id
  )

  res.status(200).json({
    success: true,
    data
  })
}

export const getRoles = async (req, res) => {
  const data = await userService.getRoles()

  res.status(200).json({
    success: true,
    data
  })
}

export const createUser = async (req, res) => {
  const data = await userService.createUser(
    req.body || {},
    req.user.id
  )

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data
  })
}

export const updateUser = async (req, res) => {
  const data = await userService.updateUser(
    req.params.id,
    req.body || {},
    req.user.id
  )

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data
  })
}

export const changeUserStatus = async (
  req,
  res
) => {
  const data =
    await userService.changeUserStatus(
      req.params.id,
      req.body?.isActive,
      req.user.id
    )

  res.status(200).json({
    success: true,
    message: 'User status updated successfully',
    data
  })
}

export const resetUserPassword = async (
  req,
  res
) => {
  const data =
    await userService.resetUserPassword(
      req.params.id,
      req.body?.newPassword,
      req.user.id
    )

  res.status(200).json({
    success: true,
    message: 'Password reset successfully',
    data
  })
}