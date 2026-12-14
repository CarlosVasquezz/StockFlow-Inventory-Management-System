import api from './api'

export const getMovements = async (
  params = {},
  signal
) => {
  const response = await api.get('/movements', {
    params,
    signal
  })

  return response.data.data
}

export const getMovementById = async (
  id,
  signal
) => {
  const response = await api.get(
    `/movements/${id}`,
    { signal }
  )

  return response.data.data
}

export const createMovement = async data => {
  const response = await api.post(
    '/movements',
    data
  )

  return response.data.data
}