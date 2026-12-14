
import api from './api'

export const getWarehouses = async (
  params = {},
  signal
) => {
  const response = await api.get(
    '/warehouses',
    { params, signal }
  )

  return response.data.data
}

export const getWarehouseOptions = async (
  signal
) => {
  const response = await api.get(
    '/warehouses/options',
    { signal }
  )

  return response.data.data
}

export const getWarehouseById = async (
  id,
  signal
) => {
  const response = await api.get(
    `/warehouses/${id}`,
    { signal }
  )

  return response.data.data
}

export const createWarehouse = async (data) => {
  const response = await api.post(
    '/warehouses',
    data
  )

  return response.data.data
}

export const updateWarehouse = async (
  id,
  data
) => {
  const response = await api.put(
    `/warehouses/${id}`,
    data
  )

  return response.data.data
}

export const updateWarehouseStatus = async (
  id,
  isActive
) => {
  const response = await api.patch(
    `/warehouses/${id}/status`,
    { isActive }
  )

  return response.data.data
}
