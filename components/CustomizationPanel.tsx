import React, { useContext, useState } from 'react';
import { CustomizationContext } from '../contexts/CustomizationContext';
import { CloseIcon, TrashIcon } from '../constants';
import type { BackgroundOption } from '../types';

interface CustomizationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const Toggle: React.FC<{ label: string; enabled: boolean; onChange: (enabled: boolean) => void; }> = ({ label, enabled, onChange }) => (
    <div className="flex items-center justify-between">
        <span className="text-gray-700 dark:text-gray-300">{label}</span>
        <button onClick={() => onChange(!enabled)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled ? 'bg-blue-600' : 'bg-gray-400 dark:bg-gray-600'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
        </button>
    </div>
);

const BackgroundItem: React.FC<{ bg: BackgroundOption; isSelected: boolean; onSelect: () => void; onRemove?: () => void; }> = ({ bg, isSelected, onSelect, onRemove }) => (
    <div className="relative cursor-pointer group" onClick={onSelect}>
        <img src={bg.url} alt={bg.name} className="w-full h-20 object-cover rounded-md" />
        <div className={`absolute inset-0 rounded-md ring-2 transition-all ${isSelected ? 'ring-blue-500' : 'ring-transparent group-hover:ring-blue-500/50'}`}></div>
        <p className="absolute bottom-1 left-2 text-xs text-white font-semibold truncate" style={{textShadow: '0 1px 3px rgba(0,0,0,0.7)'}}>{bg.name}</p>
        {bg.isCustom && (
            <button
                onClick={(e) => { e.stopPropagation(); onRemove?.(); }}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/50 hover:bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
                <TrashIcon className="w-3 h-3" />
            </button>
        )}
    </div>
);


export const CustomizationPanel: React.FC<CustomizationPanelProps> = ({ isOpen, onClose }) => {
  const { settings, saveSettings, addBackground, removeBackground } = useContext(CustomizationContext);
  const [customBgUrl, setCustomBgUrl] = useState('');

  if (!isOpen) return null;

  const handleAddBackground = () => {
      if(customBgUrl.trim()) {
          addBackground(customBgUrl.trim());
          setCustomBgUrl('');
      }
  }

  return (
    <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose}>
      <div 
        className="fixed top-0 right-0 h-full w-full max-w-sm bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg shadow-2xl p-6 border-l border-gray-200 dark:border-gray-700 overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Customize Homescreen</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
            <CloseIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>
        
        <div className="space-y-8">
            <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Appearance</h3>
                 <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg">
                    <Toggle label="Dark Mode" enabled={settings.theme === 'dark'} onChange={enabled => saveSettings({ theme: enabled ? 'dark' : 'light' })} />
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Background Image</h3>
                <div className="grid grid-cols-2 gap-3">
                    {settings.backgroundOptions.map(bg => (
                        <BackgroundItem
                            key={bg.id}
                            bg={bg}
                            isSelected={settings.background === bg.url}
                            onSelect={() => saveSettings({ background: bg.url })}
                            onRemove={bg.isCustom ? () => removeBackground(bg.id) : undefined}
                        />
                    ))}
                </div>
                 <div className="mt-4">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Add from URL</label>
                    <div className="flex gap-2 mt-1">
                        <input
                            type="text"
                            value={customBgUrl}
                            onChange={(e) => setCustomBgUrl(e.target.value)}
                            placeholder="https://..."
                            className="flex-grow bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300 dark:border-gray-600 text-sm"
                        />
                        <button onClick={handleAddBackground} className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm">Add</button>
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Widgets</h3>
                <div className="bg-gray-100 dark:bg-gray-900/50 p-4 rounded-lg space-y-4">
                    <Toggle label="Clock" enabled={settings.showClock} onChange={enabled => saveSettings({ showClock: enabled })} />
                    <Toggle label="Weather" enabled={settings.showWeather} onChange={enabled => saveSettings({ showWeather: enabled })} />
                    <Toggle label="Shortcuts" enabled={settings.showShortcuts} onChange={enabled => saveSettings({ showShortcuts: enabled })} />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};