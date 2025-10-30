import React, { useState, useContext, useMemo } from 'react';
import { HistoryContext } from '../contexts/HistoryContext';
import { HistoryEntry } from '../types';
import { TrashIcon, HistoryIcon } from '../constants';
import { ConfirmationModal } from './ConfirmationModal';

interface HistoryViewProps {
  onNavigate: (query: string) => void;
}

const formatDateGroup = (timestamp: number) => {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return 'Today';
  }
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }
  return date.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};

export const HistoryView: React.FC<HistoryViewProps> = ({ onNavigate }) => {
  const { history, removeHistoryEntry, clearHistory } = useContext(HistoryContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const filteredHistory = useMemo(() => {
    return history.filter(item =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.url.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => b.timestamp - a.timestamp);
  }, [history, searchTerm]);

  const groupedHistory = useMemo(() => {
    return filteredHistory.reduce((acc, item) => {
      const dateKey = formatDateGroup(item.timestamp);
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(item);
      return acc;
    }, {} as Record<string, HistoryEntry[]>);
  }, [filteredHistory]);

  const handleConfirmClear = () => {
    clearHistory();
    setIsConfirmModalOpen(false);
  };
  
  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto text-gray-900 dark:text-white bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm h-full overflow-y-auto rounded-lg">
      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmClear}
        title="Clear Browsing History"
        message="Are you sure you want to delete all browsing history? This action cannot be undone."
      />
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-4xl font-bold">History</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Your recent browsing activity.</p>
        </div>
        {history.length > 0 && (
           <button 
             onClick={() => setIsConfirmModalOpen(true)}
             className="px-4 py-2 rounded-md bg-red-100 dark:bg-red-800/50 hover:bg-red-200 dark:hover:bg-red-700/50 text-red-700 dark:text-red-300 font-semibold transition-colors text-sm"
           >
             Clear browsing data
           </button>
        )}
      </div>

      {history.length > 0 ? (
      <>
        <div className="mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search history..."
            className="w-full bg-gray-50 dark:bg-gray-900/50 text-gray-800 dark:text-gray-200 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300 dark:border-gray-600"
          />
        </div>
        
        {Object.keys(groupedHistory).length > 0 ? (
          <div className="space-y-8">
            {Object.entries(groupedHistory).map(([date, entries]) => (
              <div key={date}>
                <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-3 sticky top-0 bg-white/80 dark:bg-gray-800/80 py-2">{date}</h2>
                <ul className="space-y-2">
                  {entries.map(item => (
                    <li key={item.id} className="flex items-center justify-between gap-4 p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-900/50 group">
                      <div className="flex items-center gap-4 overflow-hidden">
                        <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <a href="#" onClick={(e) => { e.preventDefault(); onNavigate(item.url); }} className="flex-grow truncate">
                          <p className="font-medium text-gray-800 dark:text-gray-100 truncate group-hover:text-blue-500 dark:group-hover:text-blue-400">{item.title}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-500 truncate">{item.url}</p>
                        </a>
                      </div>
                      <button onClick={() => removeHistoryEntry(item.id)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity" aria-label={`Remove ${item.title} from history`}>
                        <TrashIcon className="w-5 h-5 text-gray-500 hover:text-red-500 dark:hover:text-red-400" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400 dark:text-gray-500">
            <p>No history entries match your search.</p>
          </div>
        )}
      </>
      ) : (
         <div className="flex flex-col items-center justify-center h-64 text-gray-400 dark:text-gray-500">
             <HistoryIcon className="w-24 h-24" />
             <h2 className="text-2xl font-bold mt-4">No history yet</h2>
             <p className="mt-1">Your browsing history will appear here.</p>
        </div>
      )}

    </div>
  );
};