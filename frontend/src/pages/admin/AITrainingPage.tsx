import React, { useState } from 'react';
import {
  BrainIcon,
  PlayIcon,
  PauseIcon,
  RotateCcwIcon,
  ActivityIcon,
  DatabaseIcon,
  LayersIcon } from
'lucide-react';
import { motion } from 'framer-motion';
import { Card, StatCard } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { aiModels } from '../../data/mockData';
export function AITrainingPage() {
  const [activeModel, setActiveModel] = useState(aiModels[0]);
  const [isTraining, setIsTraining] = useState(
    activeModel.status === 'training'
  );
  const toggleTraining = () => {
    setIsTraining(!isTraining);
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          AI Model Training
        </h1>
        <div className="flex gap-3">
          <Button
            variant="outline"
            leftIcon={<RotateCcwIcon className="w-4 h-4" />}>

            Reset
          </Button>
          <Button
            onClick={toggleTraining}
            leftIcon={
            isTraining ?
            <PauseIcon className="w-4 h-4" /> :

            <PlayIcon className="w-4 h-4" />

            }
            variant={isTraining ? 'secondary' : 'primary'}>

            {isTraining ? 'Pause Training' : 'Start Training'}
          </Button>
        </div>
      </div>

      {/* Model Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {aiModels.map((model) =>
        <div
          key={model.id}
          onClick={() => setActiveModel(model)}
          className={`
              cursor-pointer rounded-xl border p-6 transition-all duration-200
              ${activeModel.id === model.id ? 'bg-rose-50 border-rose-500 ring-1 ring-rose-500 dark:bg-rose-900/20' : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-rose-300'}
            `}>

            <div className="flex items-start justify-between mb-4">
              <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-lg">
                <BrainIcon className="w-6 h-6 text-rose-600" />
              </div>
              <Badge
              variant={
              model.status === 'deployed' ?
              'success' :
              model.status === 'training' ?
              'warning' :
              'default'
              }>

                {model.status}
              </Badge>
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
              {model.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Version {model.version}
            </p>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Accuracy</span>
              <span className="font-bold text-gray-900 dark:text-white">
                {model.accuracy}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Training Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Training Performance
            </h2>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-rose-500 rounded-full" />
                <span className="text-gray-600 dark:text-gray-400">
                  Accuracy
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 bg-gray-300 dark:bg-gray-600 rounded-full" />
                <span className="text-gray-600 dark:text-gray-400">Loss</span>
              </div>
            </div>
          </div>

          <div className="h-80 w-full flex items-end gap-1">
            {activeModel.metrics.slice(0, 50).map((metric, i) =>
            <div
              key={i}
              className="flex-1 flex flex-col justify-end gap-1 h-full group relative">

                {/* Loss Bar */}
                <motion.div
                initial={{
                  height: 0
                }}
                animate={{
                  height: `${metric.loss * 20}%`
                }}
                className="w-full bg-gray-200 dark:bg-gray-700 rounded-sm opacity-50" />

                {/* Accuracy Bar */}
                <motion.div
                initial={{
                  height: 0
                }}
                animate={{
                  height: `${metric.accuracy}%`
                }}
                className="w-full bg-rose-500 rounded-t-sm opacity-80 group-hover:opacity-100" />


                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                  <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                    Epoch {metric.epoch}: {metric.accuracy.toFixed(1)}%
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <StatCard
            title="Current Epoch"
            value={`${activeModel.epochs}/100`}
            icon={<ActivityIcon className="w-6 h-6" />} />

          <StatCard
            title="Dataset Size"
            value={activeModel.datasetSize.toLocaleString()}
            icon={<DatabaseIcon className="w-6 h-6" />} />

          <StatCard
            title="Hidden Layers"
            value="128"
            icon={<LayersIcon className="w-6 h-6" />} />


          <Card>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              GPU Utilization
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">
                    NVIDIA A100-1
                  </span>
                  <span className="text-rose-600 font-medium">92%</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 w-[92%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600 dark:text-gray-400">
                    NVIDIA A100-2
                  </span>
                  <span className="text-rose-600 font-medium">88%</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 w-[88%]" />
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>);

}