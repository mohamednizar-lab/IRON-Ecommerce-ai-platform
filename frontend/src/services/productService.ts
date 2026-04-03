import { Product, CreateProductDto, UpdateProductDto, PagedProductsResponse } from '../types/product';
import { api } from './api';
import { normalizeProduct } from './normalizers';

const asFiniteNumber = (value: unknown, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const normalizePagedProductsResponse = (
  payload: unknown,
  pageNumber: number,
  pageSize: number
): PagedProductsResponse => {
  const source = payload as any;
  const itemsSource = Array.isArray(source)
    ? source
    : Array.isArray(source?.items)
      ? source.items
      : Array.isArray(source?.Items)
        ? source.Items
        : Array.isArray(source?.data)
          ? source.data
          : Array.isArray(source?.data?.items)
            ? source.data.items
            : Array.isArray(source?.data?.Items)
              ? source.data.Items
              : [];

  return {
    items: itemsSource.map(normalizeProduct),
    totalCount: asFiniteNumber(source?.totalCount ?? source?.TotalCount, itemsSource.length),
    pageNumber: asFiniteNumber(source?.pageNumber ?? source?.PageNumber, pageNumber),
    pageSize: asFiniteNumber(source?.pageSize ?? source?.PageSize, pageSize),
  };
};

export const productService = {
  async getProducts(): Promise<Product[]> {
    const res = await api.get<Product[]>('/Product/GetProducts');
    return Array.isArray(res.data) ? res.data.map(normalizeProduct) : [];
  },

  async getProduct(id: number | string): Promise<Product> {
    const res = await api.get<Product>(`/Product/GetProduct/${id}`);
    return normalizeProduct(res.data);
  },

  async getProductsPaged(pageNumber = 1, pageSize = 10): Promise<PagedProductsResponse> {
    const res = await api.get<PagedProductsResponse>('/Product/GetProductsPaged', {
      params: { pageNumber, pageSize },
    });

    return normalizePagedProductsResponse(res.data, pageNumber, pageSize);
  },

  async addProduct(payload: CreateProductDto): Promise<Product> {
    const res = await api.post<Product>('/Product/AddProduct', payload);
    return normalizeProduct(res.data);
  },

  async updateProduct(payload: UpdateProductDto & { id: number }): Promise<Product> {
    const res = await api.put<Product>('/Product/UpdateProduct', payload);
    return normalizeProduct(res.data);
  },

  async deleteProduct(id: number | string): Promise<void> {
    await api.delete(`/Product/DeleteProduct/${id}`);
  },
};

export interface SearchProductsParams {
  name?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  pageNumber?: number;
  pageSize?: number;
}

export const searchProducts = async (params: SearchProductsParams): Promise<PagedProductsResponse> => {
  const res = await api.get<PagedProductsResponse>('/Product/SearchProducts', { params });

  return normalizePagedProductsResponse(res.data, params.pageNumber ?? 1, params.pageSize ?? 10);
};
