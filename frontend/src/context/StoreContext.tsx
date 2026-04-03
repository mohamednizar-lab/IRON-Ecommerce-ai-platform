import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Product } from '../types/product';
import { Category } from '../types/category';
import { productService } from '../services/productService';
import { categoryService } from '../services/categoryService';

interface StoreContextType {
  products: Product[];
  categories: Category[];
  loading: boolean;
  error: string | null;
  addProduct: (product: Omit<Product, 'id'>) => Promise<void>;
  updateProduct: (id: number, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: number | string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: number, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: number | string) => Promise<void>;
  refreshProducts: () => Promise<void>;
  refreshCategories: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [rawCategories, setRawCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const categories = useMemo(
    () =>
      rawCategories.map((category) => ({
        ...category,
        productCount: products.filter((product) => product.categoryId === category.id).length,
      })),
    [rawCategories, products]
  );

  const fetchProducts = useCallback(async () => {
    try {
      const data = await productService.getProductsPaged(1, 50);
      setProducts(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError('Failed to load products');
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await categoryService.getCategories();
      setRawCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      setError('Failed to load categories');
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      await Promise.all([fetchProducts(), fetchCategories()]);
      if (!cancelled) {
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchProducts, fetchCategories]);

  const addProduct = async (productData: Omit<Product, 'id'>) => {
    const created = await productService.addProduct({
      name: productData.name,
      brand: productData.brand,
      description: productData.description,
      price: productData.price ?? 0,
      stock: productData.stock ?? productData.stockCount ?? 0,
      categoryId: productData.categoryId,
      imageUrls: productData.imageUrls ?? productData.images ?? [],
    });

    setProducts((prev) => [created, ...prev]);
  };

  const updateProduct = async (id: number, updates: Partial<Product>) => {
    const updated = await productService.updateProduct({
      id,
      name: updates.name,
      brand: updates.brand,
      description: updates.description,
      price: updates.price,
      stock: updates.stock ?? updates.stockCount,
      categoryId: updates.categoryId,
      imageUrls: updates.imageUrls ?? updates.images,
    });

    setProducts((prev) => prev.map((product) => (product.id === id ? { ...product, ...updated } : product)));
  };

  const deleteProduct = async (id: number | string) => {
    await productService.deleteProduct(id);
    setProducts((prev) => prev.filter((product) => String(product.id) !== String(id)));
  };

  const addCategory = async (categoryData: Omit<Category, 'id'>) => {
    const created = await categoryService.addCategory({
      name: categoryData.name,
      description: categoryData.description,
    });

    setRawCategories((prev) => [...prev, created]);
  };

  const updateCategory = async (id: number, updates: Partial<Category>) => {
    const updated = await categoryService.updateCategory({
      id,
      name: updates.name,
      description: updates.description,
    });

    setRawCategories((prev) => prev.map((category) => (category.id === id ? { ...category, ...updated } : category)));
  };

  const deleteCategory = async (id: number | string) => {
    await categoryService.deleteCategory(id);
    setRawCategories((prev) => prev.filter((category) => String(category.id) !== String(id)));
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        categories,
        loading,
        error,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        refreshProducts: fetchProducts,
        refreshCategories: fetchCategories,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
