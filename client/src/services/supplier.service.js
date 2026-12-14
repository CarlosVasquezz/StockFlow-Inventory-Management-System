
import api from './api'

export const getSuppliers = async (
  params = {},
  signal
) => {
  const response = await api.get('/suppliers', {
    params,
    signal
  })

  return response.data.data
}

export const getSupplierOptions = async (signal) => {
  const response = await api.get('/suppliers/options', {
    signal
  })

  return response.data.data
}

export const getSupplierById = async (id, signal) => {
  const response = await api.get(`/suppliers/${id}`, {
    signal
  })

  return response.data.data
}

export const createSupplier = async (data) => {
  const response = await api.post('/suppliers', data)

  return response.data.data
}

export const updateSupplier = async (id, data) => {
  const response = await api.put(
    `/suppliers/${id}`,
    data
  )

  return response.data.data
}

export const changeSupplierStatus = async (
  id,
  isActive
) => {
  const response = await api.patch(
    `/suppliers/${id}/status`,
    { isActive }
  )

  return response.data.data
}

// Product-supplier relationships

export const getSupplierProducts = async (
  supplierId,
  params = {},
  signal
) => {
  const response = await api.get(
    `/suppliers/${supplierId}/products`,
    {
      params,
      signal
    }
  )

  return response.data.data
}

export const associateProduct = async (
  supplierId,
  data
) => {
  const response = await api.post(
    `/suppliers/${supplierId}/products`,
    data
  )

  return response.data.data
}

export const updateSupplierProductPrice = async (
  supplierId,
  productId,
  supplierPrice
) => {
  const response = await api.patch(
    `/suppliers/${supplierId}/products/${productId}`,
    { supplierPrice }
  )

  return response.data.data
}

export const removeSupplierProduct = async (
  supplierId,
  productId
) => {
  const response = await api.delete(
    `/suppliers/${supplierId}/products/${productId}`
  )

  return response.data
}
