
import api from './api'

export const getProducts = async ({
  page = 1,
  limit = 10,
  search = '',
  status = 'all',
  categoryId = 'all',
  signal
} = {}) => {
  const response = await api.get('/products', {
    params: {
      page,
      limit,
      search,
      status,
      categoryId
    },
    signal
  })

  return response.data.data
}

export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`)

  return response.data.data
}

export const createProduct = async (data) => {
  const response = await api.post('/products', data)

  return response.data
}

export const updateProduct = async (id, data) => {
  const response = await api.put(
    `/products/${id}`,
    data
  )

  return response.data
}

export const changeProductStatus = async (
  id,
  isActive
) => {
  const response = await api.patch(
    `/products/${id}/status`,
    { isActive }
  )

  return response.data
}
