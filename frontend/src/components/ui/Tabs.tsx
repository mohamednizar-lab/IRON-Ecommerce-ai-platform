import React, { useState } from 'react';
import { motion } from 'framer-motion';
interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
}
interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
  onChange?: (tabId: string) => void;
  className?: string;
}
export function Tabs({
  tabs,
  defaultTab,
  onChange,
  className = ''
}: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);
  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    onChange?.(tabId);
  };
  return (
    <div
      className={`flex gap-1 p-1 bg-gray-100 dark:bg-gray-800 rounded-lg ${className}`}>

      {tabs.map((tab) =>
      <button
        key={tab.id}
        onClick={() => handleTabClick(tab.id)}
        className={`
            relative flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors
            ${activeTab === tab.id ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}
          `}>

          {activeTab === tab.id &&
        <motion.div
          layoutId="activeTab"
          className="absolute inset-0 bg-white dark:bg-gray-700 rounded-md shadow-sm"
          transition={{
            type: 'spring',
            duration: 0.3
          }} />

        }
          <span className="relative z-10 flex items-center gap-2">
            {tab.icon}
            {tab.label}
          </span>
        </button>
      )}
    </div>);

}
interface TabPanelProps {
  children: React.ReactNode;
  value: string;
  activeValue: string;
}
export function TabPanel({ children, value, activeValue }: TabPanelProps) {
  if (value !== activeValue) return null;
  return <div>{children}</div>;
}