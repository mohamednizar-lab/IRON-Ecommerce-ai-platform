import { Category, CreateCategoryDto, UpdateCategoryDto } from '../types/category';
import { api } from './api';
import { normalizeCategory } from './normalizers';

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    const res = await api.get<Category[]>('/Category/GetCategories');
    return Array.isArray(res.data) ? res.data.map(normalizeCategory) : [];
  },

  async getCategory(id: number | string): Promise<Category> {
    const res = await api.get<Category>(`/Category/GetCategory/${id}`);
    return normalizeCategory(res.data);
  },

  async addCategory(payload: CreateCategoryDto): Promise<Category> {
    const res = await api.post<Category>('/Category/AddCategory', payload);
    return normalizeCategory(res.data);
  },

  async updateCategory(payload: UpdateCategoryDto & { id: number }): Promise<Category> {
    const res = await api.put<Category>('/Category/UpdateCategory', payload);
    return normalizeCategory(res.data);
  },

  async deleteCategory(id: number | string): Promise<void> {
    await api.delete(`/Category/DeleteCategory/${id}`);
  },
};
