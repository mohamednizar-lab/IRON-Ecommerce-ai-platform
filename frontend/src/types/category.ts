export interface Category {
  id: number;
  name: string;
  description?: string;
  slug?: string;
  icon?: string;
  productCount?: number;
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
}

export type UpdateCategoryDto = Partial<CreateCategoryDto>;
