import React, { useState, useRef, useEffect } from 'react';
import { SearchEngine } from '../types';
import { GoogleIcon, BingIcon, DuckDuckGoIcon, ChevronDownIcon } from '../constants';

interface SearchEngineSelectorProps {
  selectedEngine: SearchEngine;
  onSelectEngine: (engine: SearchEngine) => void;
}

const engines = {
  google: { Icon: GoogleIcon, name: 'Google' },
  bing: { Icon: BingIcon, name: 'Bing' },
  duckduckgo: { Icon: DuckDuckGoIcon, name: 'DuckDuckGo' },
};

export const SearchEngineSelector: React.FC<SearchEngineSelectorProps> = ({ selectedEngine, onSelectEngine }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const SelectedIcon = engines[selectedEngine].Icon;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const handleSelect = (engine: SearchEngine) => {
    onSelectEngine(engine);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-2 rounded-l-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors"
      >
        <SelectedIcon className="w-5 h-5" />
        <ChevronDownIcon className={`w-3 h-3 text-gray-500 dark:text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-2xl p-2 z-20">
          {Object.entries(engines).map(([key, { Icon, name }]) => (
            <button
              key={key}
              onClick={() => handleSelect(key as SearchEngine)}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              <Icon className="w-5 h-5" />
              <span>{name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};