import React from 'react';
import { PlusIcon, IncognitoIcon, HistoryIcon, DownloadsIcon, ExtensionsIcon, PasswordsIcon, BookmarkIcon, ClashIcon, AgentIcon } from '../constants';

interface MainMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onNewTab: () => void;
  onNewPrivateTab: () => void;
  onNavigate: (url: string) => void;
}

const MenuItem: React.FC<{ icon: React.FC<any>; text: string; onClick: () => void }> = ({ icon: Icon, text, onClick }) => (
    <button onClick={onClick} className="w-full flex items-center gap-4 px-4 py-2 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">
        <Icon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        <span>{text}</span>
    </button>
);

export const MainMenu: React.FC<MainMenuProps> = ({ isOpen, onClose, onNewTab, onNewPrivateTab, onNavigate }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-transparent z-40"
      onClick={onClose}
    >
      <div className="absolute top-16 right-4 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-2xl p-2 z-50">
        <div className="space-y-1">
            <MenuItem icon={PlusIcon} text="New Tab" onClick={onNewTab} />
            <MenuItem icon={IncognitoIcon} text="New Private Tab" onClick={onNewPrivateTab} />
            <MenuItem icon={ClashIcon} text="AI Clash" onClick={() => onNavigate('novago://clash')} />
            <MenuItem icon={AgentIcon} text="Agent Mode" onClick={() => onNavigate('novago://agent')} />
        </div>
        <hr className="my-2 border-gray-200 dark:border-gray-700" />
        <div className="space-y-1">
            <MenuItem icon={HistoryIcon} text="History" onClick={() => onNavigate('novago://history')} />
            <MenuItem icon={BookmarkIcon} text="Bookmarks" onClick={() => onNavigate('novago://bookmarks')} />
            <MenuItem icon={DownloadsIcon} text="Downloads" onClick={() => onNavigate('novago://downloads')} />
            <MenuItem icon={ExtensionsIcon} text="Extensions" onClick={() => onNavigate('novago://extensions')} />
            <MenuItem icon={PasswordsIcon} text="Passwords" onClick={() => onNavigate('novago://passwords')} />
        </div>
      </div>
    </div>
  );
};
