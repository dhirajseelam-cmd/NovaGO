import React, { useState, useEffect, KeyboardEvent } from 'react';
import { BackIcon, ForwardIcon, ReloadIcon, HubIcon, HistoryIcon, BookmarkIcon, BookmarkFilledIcon, ClashIcon, AgentIcon } from '../constants';
import { SearchEngine } from '../types';
import { SearchEngineSelector } from './SearchEngineSelector';

interface AddressBarProps {
  url: string;
  onNavigate: (url: string) => void;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
  searchEngine: SearchEngine;
  setSearchEngine: (engine: SearchEngine) => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  isBookmarkable: boolean;
}

export const AddressBar: React.FC<AddressBarProps> = ({
  url,
  onNavigate,
  onBack,
  onForward,
  onReload,
  canGoBack,
  canGoForward,
  searchEngine,
  setSearchEngine,
  isBookmarked,
  onToggleBookmark,
  isBookmarkable,
}) => {
  const [inputValue, setInputValue] = useState(url);

  useEffect(() => {
    setInputValue(url);
  }, [url]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onNavigate(inputValue);
    }
  };
  
  const handleHubClick = () => {
    onNavigate('novago://hub');
  };

  const handleClashClick = () => {
    onNavigate('novago://clash');
  };
  
  const handleHistoryClick = () => {
    onNavigate('novago://history');
  };
  
  const handleAgentClick = () => {
    onNavigate('novago://agent');
  };

  return (
    <div className="flex items-center gap-2 flex-grow pl-2">
      <button
        onClick={onBack}
        disabled={!canGoBack}
        className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        aria-label="Back"
      >
        <BackIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      </button>
      <button
        onClick={onForward}
        disabled={!canGoForward}
        className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        aria-label="Forward"
      >
        <ForwardIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      </button>
      <button onClick={onReload} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors" aria-label="Reload">
        <ReloadIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      </button>
      <button onClick={handleHistoryClick} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors" aria-label="History">
        <HistoryIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
      </button>
      <button onClick={handleHubClick} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors" aria-label="LLM Hub">
        <HubIcon className="w-5 h-5 text-purple-500 dark:text-purple-400" />
      </button>
      <button onClick={handleClashClick} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors" aria-label="AI Clash">
        <ClashIcon className="w-5 h-5 text-orange-500 dark:text-orange-400" />
      </button>
      <button onClick={handleAgentClick} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors" aria-label="Agent Mode">
        <AgentIcon className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />
      </button>
      <div className="relative flex-grow flex items-center bg-gray-200 dark:bg-[#2f3136] rounded-full">
        <SearchEngineSelector
          selectedEngine={searchEngine}
          onSelectEngine={setSearchEngine}
        />
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search or enter a URL"
          className="w-full bg-transparent text-gray-800 dark:text-gray-200 py-2 pl-3 pr-12 focus:outline-none"
        />
        {isBookmarkable && (
          <button
            onClick={onToggleBookmark}
            className="absolute right-2 p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors"
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark this page'}
          >
            {isBookmarked ? (
              <BookmarkFilledIcon className="w-5 h-5 text-blue-500" />
            ) : (
              <BookmarkIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};
