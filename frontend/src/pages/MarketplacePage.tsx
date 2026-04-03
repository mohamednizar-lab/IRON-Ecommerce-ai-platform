import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FilterIcon, SlidersHorizontalIcon, XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Sidebar } from '../components/layout/Sidebar';
import { ProductGrid } from '../components/product/ProductGrid';
import { Button } from '../components/ui/Button';
import { useStore } from '../context/StoreContext';

export function MarketplacePage() {
  const { t } = useTranslation();
  const { products, categories, loading } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(searchParams.get('category'));
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const searchQuery = searchParams.get('search') || '';

  useEffect(() => {
    setSelectedCategory(searchParams.get('category'));
    setSortBy(searchParams.get('sort') || 'featured');
  }, [searchParams]);

  const brands = useMemo(
    () => [...new Set(products.map((product) => product.brand).filter(Boolean))] as string[],
    [products]
  );

  const filteredProducts = useMemo(() => {
    let result = [...products];
    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          (product.brand || '').toLowerCase().includes(query) ||
          (product.description || '').toLowerCase().includes(query)
      );
    }

    if (selectedCategory) {
      result = result.filter((product) => String(product.categoryId) === selectedCategory);
    }

    if (selectedBrands.length > 0) {
      result = result.filter((product) => product.brand && selectedBrands.includes(product.brand));
    }

    result = result.filter((product) => product.price >= priceRange[0] && product.price <= priceRange[1]);

    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        result.sort((a, b) => b.id - a.id);
        break;
      case 'stock':
        result.sort((a, b) => b.stock - a.stock);
        break;
      case 'featured':
      default:
        result.sort((a, b) => b.id - a.id);
        break;
    }

    return result;
  }, [priceRange, products, searchQuery, selectedBrands, selectedCategory, sortBy]);

  const clearFilters = () => {
    setSelectedCategory(null);
    setSelectedBrands([]);
    setPriceRange([0, 50000]);
    setSortBy('featured');
    setSearchParams(searchQuery ? { search: searchQuery } : {});
  };

  const handleCategorySelect = (id: string | null) => {
    setSelectedCategory(id);
    const next = new URLSearchParams(searchParams);

    if (id) {
      next.set('category', id);
    } else {
      next.delete('category');
    }

    setSearchParams(next);
  };

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    selectedBrands.length +
    (priceRange[0] > 0 || priceRange[1] < 50000 ? 1 : 0);

  const categoryLabel = selectedCategory
    ? categories.find((category) => String(category.id) === selectedCategory)?.name
    : t('marketplace.allProducts');

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex gap-8">
          <Sidebar selectedCategory={selectedCategory ?? undefined} onCategorySelect={handleCategorySelect} />

          <div className="min-w-0 flex-1">
            <div className="rounded-[2rem] border border-gray-200 bg-gradient-to-br from-gray-50 to-white p-8 dark:border-gray-800 dark:from-gray-900 dark:to-gray-950">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-600">{t('marketplace.title')}</p>
              <h1 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                {searchQuery ? t('marketplace.searchResultsFor', { query: searchQuery }) : categoryLabel}
              </h1>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {t('marketplace.productsFound', { count: filteredProducts.length })}
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-4 rounded-[2rem] border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<FilterIcon className="h-4 w-4" />}
                  onClick={() => setShowFilters((value) => !value)}
                >
                  {t('marketplace.filters')} {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
                </Button>
                {activeFilterCount > 0 && (
                  <button onClick={clearFilters} className="text-sm font-semibold text-rose-600 hover:text-rose-700">
                    {t('marketplace.clearAll')}
                  </button>
                )}
                {selectedBrands.map((brand) => (
                  <button
                    key={brand}
                    onClick={() => setSelectedBrands((prev) => prev.filter((value) => value !== brand))}
                    className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  >
                    {brand}
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <SlidersHorizontalIcon className="h-4 w-4 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(event) => {
                    const next = new URLSearchParams(searchParams);
                    next.set('sort', event.target.value);
                    setSortBy(event.target.value);
                    setSearchParams(next);
                  }}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:border-white"
                >
                  <option value="featured">{t('marketplace.featured')}</option>
                  <option value="newest">{t('marketplace.newest')}</option>
                  <option value="price-low">{t('marketplace.priceLowHigh')}</option>
                  <option value="price-high">{t('marketplace.priceHighLow')}</option>
                  <option value="stock">{t('marketplace.bestStocked')}</option>
                </select>
              </div>
            </div>

            {showFilters && (
              <div className="mt-6 grid gap-6 rounded-[2rem] border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-900 lg:grid-cols-[1fr_2fr]">
                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">{t('marketplace.priceRange')}</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(event) => setPriceRange([Number(event.target.value), priceRange[1]])}
                      className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                      placeholder={t('common.min')}
                    />
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(event) => setPriceRange([priceRange[0], Number(event.target.value)])}
                      className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                      placeholder={t('common.max')}
                    />
                  </div>
                </div>

                <div>
                  <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">{t('marketplace.brands')}</h2>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {brands.map((brand) => {
                      const active = selectedBrands.includes(brand);

                      return (
                        <button
                          key={brand}
                          onClick={() =>
                            setSelectedBrands((prev) =>
                              active ? prev.filter((value) => value !== brand) : [...prev, brand]
                            )
                          }
                          className={`rounded-full border px-4 py-2 text-sm transition ${
                            active
                              ? 'border-gray-900 bg-gray-900 text-white dark:border-white dark:bg-white dark:text-gray-900'
                              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-300 dark:hover:border-white'
                          }`}
                        >
                          {brand}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8">
              <ProductGrid products={filteredProducts} loading={loading} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
