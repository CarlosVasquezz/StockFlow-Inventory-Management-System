
import api from './api'

// Get inventory records

export const getInventory = async (
  params = {},
  signal
) => {
  const response = await api.get('/inventory', {
    params,
    signal
  })

  return response.data.data
}

// Get inventory record by ID

export const getInventoryById = async (
  id,
  signal
) => {
  const response = await api.get(
    `/inventory/${id}`,
    { signal }
  )

  return response.data.data
}

// Register product in warehouse

export const createInventory = async (data) => {
  const response = await api.post(
    '/inventory',
    data
  )

  return response.data
}

// Update minimum stock

export const updateMinimumStock = async (
  id,
  minimumStock
) => {
  const response = await api.patch(
    `/inventory/${id}/minimum-stock`,
    { minimumStock }
  )

  return response.data
}

// Search active products for registration

export const searchInventoryProducts = async (
  search = '',
  signal
) => {
  const response = await api.get('/products', {
    params: {
      search,
      status: 'active',
      page: 1,
      limit: 20
    },
    signal
  })

  return response.data.data.products
}

// Get active warehouses for registration

export const getInventoryWarehouseOptions = async (
  signal
) => {
  const response = await api.get(
    '/warehouses/options',
    { signal }
  )

  return response.data.data
}
