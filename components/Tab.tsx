import React from 'react';
import type { Tab as TabType } from '../types';
import { CloseIcon, GeminiIcon, ChatGPTIcon, GrokIcon, PerplexityIcon, IncognitoIcon, NovaGoIcon } from '../constants';

interface TabProps {
  tab: TabType;
  isActive: boolean;
  onSelect: () => void;
  onClose: () => void;
}

const LLM_ICONS: { [key: string]: React.FC<React.SVGProps<SVGSVGElement>> } = {
    gemini: GeminiIcon,
    chatgpt: ChatGPTIcon,
    grok: GrokIcon,
    perplexity: PerplexityIcon,
};


export const Tab: React.FC<TabProps> = ({ tab, isActive, onSelect, onClose }) => {
  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClose();
  };
  
  const isPrivate = tab.isPrivate;
  const baseClasses = "relative flex items-center gap-2 max-w-xs pl-3 pr-1 py-2 rounded-t-lg cursor-pointer border-r border-t transition-colors duration-150";
  
  const activeClasses = "bg-white dark:bg-[#2f3136] border-gray-300 dark:border-gray-600";
  const inactiveClasses = "bg-transparent border-transparent hover:bg-black/5 dark:hover:bg-white/5";
  
  const Icon = isPrivate ? IncognitoIcon
    : tab.content.type === 'CHAT' && tab.content.llm && LLM_ICONS[tab.content.llm] 
    ? LLM_ICONS[tab.content.llm]
    : NovaGoIcon;

  return (
    <div
      onClick={onSelect}
      className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
    >
      <Icon className={`w-4 h-4 flex-shrink-0 ${isPrivate ? 'text-gray-500 dark:text-gray-400' : 'text-blue-500'}`} />
      <span className="text-sm truncate flex-grow text-gray-800 dark:text-gray-300">{tab.title}</span>
      <button
        onClick={handleClose}
        className="p-1 rounded-full hover:bg-red-500/10 dark:hover:bg-red-500/20 group flex-shrink-0"
        aria-label={`Close tab: ${tab.title}`}
      >
        <CloseIcon className="w-3 h-3 text-gray-500 dark:text-gray-400 group-hover:text-red-500 dark:group-hover:text-red-400" />
      </button>
      {isActive && <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${isActive ? 'bg-white dark:bg-[#2f3136]' : ''}`}></div>}
    </div>
  );
};