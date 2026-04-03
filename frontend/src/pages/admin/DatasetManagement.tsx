import React, { useState } from 'react';
import {
  DatabaseIcon,
  UploadCloudIcon,
  TagIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SearchIcon } from
'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { datasets, datasetImages } from '../../data/mockData';
export function DatasetManagement() {
  const [activeTab, setActiveTab] = useState<'datasets' | 'labeling'>(
    'datasets'
  );
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dataset Management
        </h1>
        <div className="flex gap-3">
          <Button variant="outline" leftIcon={<TagIcon className="w-4 h-4" />}>
            Manage Labels
          </Button>
          <Button leftIcon={<UploadCloudIcon className="w-4 h-4" />}>
            Upload Data
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setActiveTab('datasets')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'datasets' ? 'border-rose-600 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>

          Datasets
        </button>
        <button
          onClick={() => setActiveTab('labeling')}
          className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'labeling' ? 'border-rose-600 text-rose-600' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>

          Data Labeling
        </button>
      </div>

      {activeTab === 'datasets' ?
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {datasets.map((dataset) =>
        <Card
          key={dataset.id}
          className="hover:shadow-md transition-shadow">

              <div className="flex items-start justify-between mb-4">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <DatabaseIcon className="w-6 h-6 text-blue-600" />
                </div>
                <Badge
              variant={
              dataset.status === 'ready' ?
              'success' :
              dataset.status === 'processing' ?
              'warning' :
              'error'
              }>

                  {dataset.status}
                </Badge>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                {dataset.name}
              </h3>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Images
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {dataset.imageCount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Labeled
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {dataset.labeledCount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Size</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {dataset.size}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-4">
                {dataset.categories.slice(0, 3).map((cat) =>
            <span
              key={cat}
              className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs text-gray-600 dark:text-gray-400">

                    {cat}
                  </span>
            )}
                {dataset.categories.length > 3 &&
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs text-gray-600 dark:text-gray-400">
                    +{dataset.categories.length - 3}
                  </span>
            }
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  Edit
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  Export
                </Button>
              </div>
            </Card>
        )}
        </div> :

      <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <div className="relative flex-1 max-w-md">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                type="text"
                placeholder="Search images..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500" />

              </div>
              <div className="flex gap-2">
                <Button variant="outline">Skip</Button>
                <Button>Save Labels</Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Image Canvas */}
              <div className="lg:col-span-2 bg-gray-100 dark:bg-gray-900 rounded-xl overflow-hidden relative group">
                <img
                src={datasetImages[0].url}
                alt="Labeling"
                className="w-full h-[500px] object-contain" />

                {/* Bounding Box Overlay */}
                {datasetImages[0].boundingBoxes?.map((box, i) =>
              <div
                key={i}
                className="absolute border-2 border-rose-500 bg-rose-500/10 hover:bg-rose-500/20 cursor-pointer"
                style={{
                  left: box.x,
                  top: box.y,
                  width: box.width,
                  height: box.height
                }}>

                    <span className="absolute -top-6 left-0 bg-rose-500 text-white text-xs px-2 py-0.5 rounded">
                      {box.label} ({Math.round(box.confidence * 100)}%)
                    </span>
                  </div>
              )}
              </div>

              {/* Labeling Controls */}
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Detected Objects
                  </h3>
                  <div className="space-y-3">
                    {datasetImages[0].boundingBoxes?.map((box, i) =>
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">

                        <div className="flex items-center gap-3">
                          <span className="w-3 h-3 bg-rose-500 rounded-full" />
                          <span className="font-medium text-gray-900 dark:text-white">
                            {box.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">
                            {Math.round(box.confidence * 100)}%
                          </span>
                          <button className="text-gray-400 hover:text-red-500">
                            <AlertCircleIcon className="w-4 h-4" />
                          </button>
                          <button className="text-green-500">
                            <CheckCircleIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                  )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Add Label
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {[
                  'Handbag',
                  'Strap',
                  'Logo',
                  'Hardware',
                  'Handle',
                  'Zipper'].
                  map((label) =>
                  <button
                    key={label}
                    className="px-3 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-rose-500 hover:text-rose-500 transition-colors">

                        {label}
                      </button>
                  )}
                    <button className="px-3 py-1.5 text-sm border border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                      + New Class
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      }
    </div>);

}