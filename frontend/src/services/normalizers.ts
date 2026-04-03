import { Category } from '../types/category';
import { Product } from '../types/product';
import { PRODUCT_PLACEHOLDER_IMAGE } from '../utils/productPlaceholder';

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const deriveCategoryIcon = (name: string) => {
  const value = name.toLowerCase();

  if (value.includes('wallet')) return 'Wallet';
  if (value.includes('travel') || value.includes('luggage')) return 'Briefcase';
  if (value.includes('jewel') || value.includes('accessor')) return 'Gem';
  if (value.includes('case') || value.includes('organizer')) return 'Box';
  if (value.includes('bag') || value.includes('tote') || value.includes('backpack')) return 'ShoppingBag';

  return 'Package';
};

const asStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => String(item || '').trim())
    .filter(Boolean);
};

export const normalizeCategory = (raw: any): Category => {
  const name = String(raw?.name ?? raw?.Name ?? raw?.categoryName ?? raw?.CategoryName ?? '');

  return {
    id: Number(raw?.id ?? raw?.Id ?? raw?.categoryId ?? raw?.CategoryId ?? 0),
    name,
    description: raw?.description ?? raw?.Description ?? '',
    slug: raw?.slug ?? raw?.Slug ?? slugify(name),
    icon: raw?.icon ?? raw?.Icon ?? deriveCategoryIcon(name),
    productCount: Number(raw?.productCount ?? raw?.ProductCount ?? 0),
  };
};

export const normalizeProduct = (raw: any): Product => {
  const imageUrls = asStringArray(
    raw?.imageUrls ??
      raw?.ImageUrls ??
      raw?.imagesURL ??
      raw?.ImagesURL ??
      raw?.images ??
      raw?.Images ??
      (raw?.primaryImageUrl ? [raw.primaryImageUrl] : raw?.imageURL ? [raw.imageURL] : [])
  );
  const safeImageUrls = imageUrls.length > 0 ? imageUrls : [PRODUCT_PLACEHOLDER_IMAGE];
  const primaryImageUrl =
    String(
      raw?.primaryImageUrl ??
        raw?.PrimaryImageUrl ??
        raw?.imageURL ??
        raw?.ImageURL ??
        safeImageUrls[0] ??
        ''
    ).trim() || PRODUCT_PLACEHOLDER_IMAGE;
  const stock = Number(raw?.stock ?? raw?.Stock ?? raw?.stockCount ?? raw?.StockCount ?? 0);
  const price = Number(raw?.price ?? raw?.Price ?? 0);

  return {
    id: Number(raw?.id ?? raw?.Id ?? raw?.productId ?? raw?.ProductId ?? 0),
    name: String(raw?.name ?? raw?.Name ?? raw?.productName ?? raw?.ProductName ?? ''),
    brand: raw?.brand ?? raw?.Brand ? String(raw?.brand ?? raw?.Brand) : undefined,
    description: raw?.description ?? raw?.Description ?? '',
    price,
    stock,
    categoryId: Number(raw?.categoryId ?? raw?.CategoryId ?? 0),
    primaryImageUrl,
    imageUrls: safeImageUrls,
    imageURL: primaryImageUrl,
    imagesURL: safeImageUrls,
    images: safeImageUrls,
    category: raw?.category ?? raw?.Category ? String(raw?.category ?? raw?.Category) : undefined,
    stockCount: stock,
    inStock: stock > 0,
    originalPrice: raw?.originalPrice ?? raw?.OriginalPrice ? Number(raw?.originalPrice ?? raw?.OriginalPrice) : undefined,
    specifications: raw?.specifications ?? raw?.Specifications ?? undefined,
    colors: Array.isArray(raw?.colors) ? raw.colors : Array.isArray(raw?.Colors) ? raw.Colors : undefined,
    sizes: Array.isArray(raw?.sizes) ? raw.sizes : Array.isArray(raw?.Sizes) ? raw.Sizes : undefined,
    createdAt: raw?.createdAt ?? raw?.CreatedAt ?? undefined,
  };
};
