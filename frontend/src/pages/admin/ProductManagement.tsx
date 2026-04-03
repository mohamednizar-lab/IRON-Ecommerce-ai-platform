import React, { useEffect, useMemo, useState } from 'react';
import { EditIcon, PackageIcon, PlusIcon, SearchIcon, TrashIcon, UploadIcon, XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { useStore } from '../../context/StoreContext';
import { useNotification } from '../../context/NotificationContext';
import { Product } from '../../types';
import { api } from '../../services/api';
import { formatEGP } from '../../utils/formatCurrency';

const createInitialForm = () => ({
  name: '',
  brand: '',
  description: '',
  price: '',
  stock: '',
  categoryId: '',
  imageUrls: [''],
});

export function ProductManagement() {
  const { t } = useTranslation();
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStore();
  const { addNotification } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState(createInitialForm());

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        brand: editingProduct.brand || '',
        description: editingProduct.description || '',
        price: String(editingProduct.price || 0),
        stock: String(editingProduct.stock || 0),
        categoryId: String(editingProduct.categoryId),
        imageUrls: editingProduct.imageUrls?.length ? editingProduct.imageUrls : [''],
      });
      return;
    }

    setFormData({
      ...createInitialForm(),
      categoryId: categories[0] ? String(categories[0].id) : '',
    });
  }, [editingProduct, categories, isModalOpen]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.brand || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || String(product.categoryId) === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [categoryFilter, products, searchTerm]);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();

    const price = Number(formData.price);
    const stock = Number(formData.stock);
    const categoryId = Number(formData.categoryId);
    const imageUrls = formData.imageUrls.map((value) => value.trim()).filter(Boolean);

    if (!formData.name.trim() || !formData.brand.trim() || !categoryId) {
      addNotification(t('adminProducts.validationMissingTitle'), t('adminProducts.validationMissingBody'), 'error');
      return;
    }

    if (Number.isNaN(price) || price < 0 || Number.isNaN(stock) || stock < 0) {
      addNotification(t('adminProducts.validationInvalidTitle'), t('adminProducts.validationInvalidBody'), 'error');
      return;
    }

    try {
      const payload = {
        name: formData.name.trim(),
        brand: formData.brand.trim(),
        description: formData.description.trim(),
        price,
        stock,
        categoryId,
        imageUrls,
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, payload);
        addNotification(t('adminProducts.updatedTitle'), t('adminProducts.updatedBody'), 'success');
      } else {
        await addProduct(payload as Omit<Product, 'id'>);
        addNotification(t('adminProducts.createdTitle'), t('adminProducts.createdBody'), 'success');
      }

      setIsModalOpen(false);
      setEditingProduct(null);
    } catch {
      addNotification(t('adminProducts.saveFailedTitle'), t('adminProducts.saveFailedBody'), 'error');
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(t('adminProducts.confirmDelete', { name: product.name }))) return;

    try {
      await deleteProduct(product.id);
      addNotification(t('adminProducts.deletedTitle'), t('adminProducts.deletedBody', { name: product.name }), 'success');
    } catch {
      addNotification(t('adminProducts.deleteFailedTitle'), t('adminProducts.deleteFailedBody'), 'error');
    }
  };

  const addImageField = () => {
    setFormData((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, ''] }));
  };

  const updateImageField = (index: number, value: string) => {
    setFormData((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.map((entry, currentIndex) => (currentIndex === index ? value : entry)),
    }));
  };

  const removeImageField = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      imageUrls: prev.imageUrls.filter((_, currentIndex) => currentIndex !== index).length
        ? prev.imageUrls.filter((_, currentIndex) => currentIndex !== index)
        : [''],
    }));
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);

    try {
      const formPayload = new FormData();
      formPayload.append('image', file);
      const response = await api.post('/Product/UploadProductImage', formPayload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const imageUrl = String(response.data?.imageUrl ?? response.data ?? '').trim();
      if (!imageUrl) throw new Error();

      setFormData((prev) => ({
        ...prev,
        imageUrls: prev.imageUrls[0] ? [...prev.imageUrls, imageUrl] : [imageUrl],
      }));
      addNotification(t('adminProducts.imageUploadSuccessTitle'), t('adminProducts.imageUploadSuccessBody'), 'success');
    } catch {
      addNotification(t('adminProducts.imageUploadFailedTitle'), t('adminProducts.imageUploadFailedBody'), 'error');
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('adminProducts.title')}</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t('adminProducts.subtitle')}</p>
        </div>
        <Button
          onClick={() => {
            setEditingProduct(null);
            setIsModalOpen(true);
          }}
          leftIcon={<PlusIcon className="h-4 w-4" />}
        >
          {t('adminProducts.addProduct')}
        </Button>
      </div>

      <Card>
        <div className="mb-6 flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t('adminProducts.searchPlaceholder')}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
          >
            <option value="all">{t('adminProducts.allCategories')}</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminProducts.product')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminProducts.category')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminProducts.price')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminProducts.stock')}</th>
                <th className="px-4 py-3 text-end text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminProducts.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                    {t('adminProducts.noProductsFound')}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-950">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
                          {product.primaryImageUrl || product.imageUrls?.[0] ? (
                            <img
                              src={product.primaryImageUrl || product.imageUrls[0]}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <PackageIcon className="h-5 w-5 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{product.name}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">
                      {categories.find((category) => category.id === product.categoryId)?.name || t('adminProducts.unassigned')}
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-900 dark:text-white">{formatEGP(product.price)}</td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{product.stock}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingProduct(product);
                            setIsModalOpen(true);
                          }}
                          className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                          aria-label={t('common.edit')}
                        >
                          <EditIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="rounded-xl p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                          aria-label={t('common.delete')}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? t('adminProducts.editProduct') : t('adminProducts.addNewProduct')}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Input label={t('adminProducts.productName')} value={formData.name} onChange={(event) => setFormData({ ...formData, name: event.target.value })} required />
            <Input label={t('adminProducts.brand')} value={formData.brand} onChange={(event) => setFormData({ ...formData, brand: event.target.value })} required />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">{t('adminProducts.category')}</label>
              <select
                value={formData.categoryId}
                onChange={(event) => setFormData({ ...formData, categoryId: event.target.value })}
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
                required
              >
                <option value="" disabled>{t('adminProducts.selectCategory')}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <Input label={t('adminProducts.price')} type="number" min="0" step="0.01" value={formData.price} onChange={(event) => setFormData({ ...formData, price: event.target.value })} required />
            <Input label={t('adminProducts.stock')} type="number" min="0" value={formData.stock} onChange={(event) => setFormData({ ...formData, stock: event.target.value })} required />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">{t('adminProducts.description')}</label>
            <textarea
              value={formData.description}
              onChange={(event) => setFormData({ ...formData, description: event.target.value })}
              rows={4}
              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('adminProducts.productImages')}</label>
              <button type="button" onClick={addImageField} className="text-sm font-semibold text-rose-600 hover:text-rose-700">
                {t('adminProducts.addImageUrl')}
              </button>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50">
              <UploadIcon className="h-4 w-4" />
              {uploadingImage ? t('adminProducts.uploadingImage') : t('adminProducts.uploadImage')}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
            </label>

            {formData.imageUrls.map((url, index) => (
              <div key={index} className="flex gap-2">
                <Input value={url} onChange={(event) => updateImageField(index, event.target.value)} placeholder="https://..." className="flex-1" />
                {formData.imageUrls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeImageField(index)}
                    className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label={t('adminProducts.removeImage')}
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-800">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit">{editingProduct ? t('common.save') : t('adminProducts.createProduct')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
