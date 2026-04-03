export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: number;
  name: string;
  brand?: string;
  description?: string;
  price: number;
  stock: number;
  categoryId: number;
  primaryImageUrl?: string;
  imageUrls: string[];
  imageURL?: string;
  imagesURL?: string[];
  images?: string[];
  originalPrice?: number;
  category?: string;
  colors?: ProductColor[];
  sizes?: string[];
  inStock?: boolean;
  stockCount?: number;
  aiMatchScore?: number;
  aiTags?: string[];
  aiDescription?: string;
  specifications?: Record<string, string>;
  createdAt?: string;
}

export interface CreateProductDto {
  name: string;
  brand?: string;
  description?: string;
  price: number;
  stock: number;
  categoryId: number;
  imageUrls: string[];
}

export type UpdateProductDto = Partial<CreateProductDto>;

export interface PagedProductsResponse {
  items: Product[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}
