import React, { useContext } from 'react';
import { User } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import { LogoutIcon, UserIcon } from '../constants';

interface UserProfilePopoverProps {
  isOpen: boolean;
  user: User;
  onClose: () => void;
}

export const UserProfilePopover: React.FC<UserProfilePopoverProps> = ({ isOpen, user, onClose }) => {
  const { logout } = useContext(AuthContext);

  if (!isOpen) return null;

  const handleLogout = () => {
    logout();
    onClose();
  };

  return (
     <div
      className="fixed inset-0 bg-transparent z-40"
      onClick={onClose}
    >
      <div className="absolute top-16 right-16 w-60 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-2xl p-2 z-50">
        <div className="flex items-center gap-3 p-2 border-b border-gray-200 dark:border-gray-700 mb-2">
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-white" />
            </div>
            <div>
                <p className="font-semibold text-gray-900 dark:text-white">{user.username}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Welcome to NovaGO</p>
            </div>
        </div>
        <button 
          onClick={handleLogout} 
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
        >
          <LogoutIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
};