import api from "./api";

export const getCategories = async (params = {}, signal) => {
  const response = await api.get("/categories", {
    params,
    signal,
  });

  return response.data.data;
};

export const getCategoryById = async (id) => {
  const response = await api.get(`/categories/${id}`);

  return response.data.data;
};

export const createCategory = async (data) => {
  const response = await api.post("/categories", data);

  return response.data.data;
};

export const updateCategory = async (id, data) => {
  const response = await api.put(`/categories/${id}`, data);

  return response.data.data;
};

export const updateCategoryStatus = async (id, isActive) => {
  const response = await api.patch(`/categories/${id}/status`, { isActive });

  return response.data.data;
};

export const getCategoryOptions = async (signal) => {
  const response = await api.get("/categories/options", { signal });

  return response.data.data;
};
