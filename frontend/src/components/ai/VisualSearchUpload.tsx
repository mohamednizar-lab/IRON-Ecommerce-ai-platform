import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloudIcon, ImageIcon, XIcon, SparklesIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Button } from '../ui/Button';

interface VisualSearchUploadProps {
  onSearch: (file: File) => void;
  isProcessing?: boolean;
}

export function VisualSearchUpload({ onSearch, isProcessing = false }: VisualSearchUploadProps) {
  const { t } = useTranslation();
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp'],
    },
    maxFiles: 1,
    disabled: isProcessing,
  });

  const handleClear = () => {
    setPreview(null);
    setSelectedFile(null);
  };

  const handleSearch = () => {
    if (selectedFile) {
      onSearch(selectedFile);
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <AnimatePresence mode="wait">
        {!preview ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            {...getRootProps()}
            className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-200 ${
              isDragActive
                ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20'
                : 'border-gray-300 hover:border-rose-400 hover:bg-gray-50 dark:border-gray-700 dark:hover:border-rose-600 dark:hover:bg-gray-800/50'
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/30">
                <UploadCloudIcon className="h-8 w-8 text-rose-600" />
              </div>
              <div>
                <p className="mb-1 text-lg font-semibold text-gray-900 dark:text-white">
                  {isDragActive ? t('visualSearch.dropHere') : t('visualSearch.uploadPrompt')}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t('visualSearch.dragOrBrowse')}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
                <ImageIcon className="h-4 w-4" />
                <span>{t('visualSearch.supportedFormats')}</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="preview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative"
          >
            <div className="relative overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
              <img src={preview} alt={t('visualSearch.uploadedImageAlt')} className="h-80 w-full object-contain" />

              {!isProcessing && (
                <button
                  onClick={handleClear}
                  className="absolute right-4 top-4 rounded-full bg-white p-2 shadow-lg transition-colors hover:bg-gray-100 dark:bg-gray-900 dark:hover:bg-gray-800"
                  aria-label={t('visualSearch.removeImage')}
                >
                  <XIcon className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
              )}

              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-black/60"
                >
                  <div className="relative">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      className="h-16 w-16 rounded-full border-4 border-rose-500/30 border-t-rose-500"
                    />

                    <SparklesIcon className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-rose-500" />
                  </div>
                  <p className="mt-4 font-medium text-white">{t('visualSearch.processingTitle')}</p>
                  <p className="mt-1 text-sm text-gray-300">{t('visualSearch.processingDescription')}</p>
                </motion.div>
              )}
            </div>

            {!isProcessing && (
              <div className="mt-4 flex justify-center">
                <Button onClick={handleSearch} size="lg" leftIcon={<SparklesIcon className="h-5 w-5" />}>
                  {t('visualSearch.searchButton')}
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
