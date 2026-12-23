import api from "./axiosConfig";
import { mapCategory } from "./mappers";

// GET /api/category
export async function fetchCategories(customerId) {
  const params = customerId ? { customerId } : {};
  const response = await api.get("/api/category", { params });
  return response.data.map(mapCategory);
}

// POST /api/category
// Backend expects: { customerId, categoryName, categoryDescription, categoryType }
// categoryType must be exactly "INCOME" or "EXPENSE" (backend enum values).
export async function createCategory(payload) {
  const response = await api.post("/api/category", {
    customer_id:            payload.customerId,
    category_name:          payload.categoryName,
    category_description:   payload.categoryDescription,
    category_type:          payload.categoryType,
  });
  return mapCategory(response.data);
}

// PUT /api/category/{id}
export async function updateCategory(id, payload) {
  const response = await api.put(`/api/category/${id}`, {
    customer_id:            payload.customerId,
    category_name:          payload.categoryName,
    category_description:   payload.categoryDescription,
    category_type:          payload.categoryType,
  });
  return mapCategory(response.data);
}

// DELETE /api/category/{id}
export async function deleteCategory(id) {
  await api.delete(`/api/category/${id}`);
}
