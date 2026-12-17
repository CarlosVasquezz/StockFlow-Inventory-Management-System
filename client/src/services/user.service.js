
import api from './api'

export const getUsers = async (
  params = {},
  signal
) => {
  const response = await api.get('/users', {
    params,
    signal
  })

  return response.data.data
}

export const getUserById = async (id, signal) => {
  const response = await api.get(`/users/${id}`, {
    signal
  })

  return response.data.data
}

export const getRoles = async signal => {
  const response = await api.get('/users/roles', {
    signal
  })

  return response.data.data
}

export const createUser = async data => {
  const response = await api.post('/users', data)

  return response.data.data
}

export const updateUser = async (id, data) => {
  const response = await api.put(`/users/${id}`, data)

  return response.data.data
}

export const updateUserStatus = async (id, isActive) => {
  const response = await api.patch(
    `/users/${id}/status`,
    { isActive }
  )

  return response.data.data
}

export const resetUserPassword = async (id, newPassword) => {
  const response = await api.patch(
    `/users/${id}/password`,
    { newPassword }
  )

  return response.data.data
}
