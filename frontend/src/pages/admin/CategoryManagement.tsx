import React, { useEffect, useMemo, useState } from 'react';
import { EditIcon, PlusIcon, SearchIcon, TrashIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { useStore } from '../../context/StoreContext';
import { useNotification } from '../../context/NotificationContext';
import { Category } from '../../types';

const createInitialForm = () => ({
  name: '',
  description: '',
});

export function CategoryManagement() {
  const { t } = useTranslation();
  const { categories, addCategory, updateCategory, deleteCategory } = useStore();
  const { addNotification } = useNotification();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState(createInitialForm());

  useEffect(() => {
    if (editingCategory) {
      setFormData({
        name: editingCategory.name,
        description: editingCategory.description || '',
      });
      return;
    }

    setFormData(createInitialForm());
  }, [editingCategory, isModalOpen]);

  const filteredCategories = useMemo(
    () =>
      categories.filter(
        (category) =>
          category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (category.description || '').toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [categories, searchTerm]
  );

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      addNotification(t('adminCategories.validationNameRequiredTitle'), t('adminCategories.validationNameRequiredBody'), 'error');
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, {
          name: formData.name.trim(),
          description: formData.description.trim(),
        });
        addNotification(t('adminCategories.updatedTitle'), t('adminCategories.updatedBody'), 'success');
      } else {
        await addCategory({
          name: formData.name.trim(),
          description: formData.description.trim(),
        } as Omit<Category, 'id'>);
        addNotification(t('adminCategories.createdTitle'), t('adminCategories.createdBody'), 'success');
      }

      setIsModalOpen(false);
      setEditingCategory(null);
    } catch {
      addNotification(t('adminCategories.saveFailedTitle'), t('adminCategories.saveFailedBody'), 'error');
    }
  };

  const handleDelete = async (category: Category) => {
    if (!window.confirm(t('adminCategories.confirmDelete', { name: category.name }))) return;

    try {
      await deleteCategory(category.id);
      addNotification(t('adminCategories.deletedTitle'), t('adminCategories.deletedBody', { name: category.name }), 'success');
    } catch {
      addNotification(t('adminCategories.deleteFailedTitle'), t('adminCategories.deleteFailedBody'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('adminCategories.title')}</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t('adminCategories.subtitle')}</p>
        </div>
        <Button
          onClick={() => {
            setEditingCategory(null);
            setIsModalOpen(true);
          }}
          leftIcon={<PlusIcon className="h-4 w-4" />}
        >
          {t('adminCategories.addCategory')}
        </Button>
      </div>

      <Card>
        <div className="mb-6 max-w-md">
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={t('adminCategories.searchPlaceholder')}
              className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800">
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminCategories.name')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminCategories.slug')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminCategories.products')}</th>
                <th className="px-4 py-3 text-start text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminCategories.description')}</th>
                <th className="px-4 py-3 text-end text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('adminCategories.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                    {t('adminCategories.noCategories')}
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50 dark:hover:bg-gray-950">
                    <td className="px-4 py-4 font-semibold text-gray-900 dark:text-white">{category.name}</td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{category.slug}</td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{category.productCount || 0}</td>
                    <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{category.description || '-'}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingCategory(category);
                            setIsModalOpen(true);
                          }}
                          className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                          aria-label={t('adminCategories.edit')}
                        >
                          <EditIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(category)}
                          className="rounded-xl p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                          aria-label={t('adminCategories.delete')}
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
        title={editingCategory ? t('adminCategories.editCategory') : t('adminCategories.addNewCategory')}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label={t('adminCategories.categoryName')}
            value={formData.name}
            onChange={(event) => setFormData({ ...formData, name: event.target.value })}
            required
          />
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">{t('adminCategories.description')}</label>
            <textarea
              value={formData.description}
              onChange={(event) => setFormData({ ...formData, description: event.target.value })}
              rows={4}
              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900 dark:border-gray-700 dark:bg-gray-950 dark:text-white dark:focus:border-white"
            />
          </div>
          <div className="flex justify-end gap-3 border-t border-gray-200 pt-4 dark:border-gray-800">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit">{editingCategory ? t('common.save') : t('adminCategories.createCategory')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
