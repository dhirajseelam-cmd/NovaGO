import React, { useState, useContext, useMemo } from 'react';
import { BookmarkContext } from '../contexts/BookmarkContext';
import { TrashIcon, BookmarkFilledIcon } from '../constants';

interface BookmarksViewProps {
  onNavigate: (query: string) => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({ onNavigate }) => {
  const { bookmarks, removeBookmark } = useContext(BookmarkContext);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter(item =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.url.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => a.title.localeCompare(b.title));
  }, [bookmarks, searchTerm]);

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto text-gray-900 dark:text-white bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm h-full overflow-y-auto rounded-lg">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-4xl font-bold">Bookmarks</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Your saved pages.</p>
        </div>
      </div>

      {bookmarks.length > 0 ? (
      <>
        <div className="mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search bookmarks..."
            className="w-full bg-gray-50 dark:bg-gray-900/50 text-gray-800 dark:text-gray-200 rounded-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300 dark:border-gray-600"
          />
        </div>
        
        {filteredBookmarks.length > 0 ? (
          <ul className="space-y-2">
            {filteredBookmarks.map(item => (
              <li key={item.id} className="flex items-center justify-between gap-4 p-3 rounded-md hover:bg-gray-100 dark:hover:bg-gray-900/50 group">
                <a href="#" onClick={(e) => { e.preventDefault(); onNavigate(item.url); }} className="flex-grow truncate flex items-center gap-4">
                  <BookmarkFilledIcon className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <div className="overflow-hidden">
                    <p className="font-medium text-gray-800 dark:text-gray-100 truncate group-hover:text-blue-500 dark:group-hover:text-blue-400">{item.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 truncate">{item.url}</p>
                  </div>
                </a>
                <button onClick={() => removeBookmark(item.url)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" aria-label={`Remove ${item.title} from bookmarks`}>
                  <TrashIcon className="w-5 h-5 text-gray-500 hover:text-red-500 dark:hover:text-red-400" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-16 text-gray-400 dark:text-gray-500">
            <p>No bookmarks match your search.</p>
          </div>
        )}
      </>
      ) : (
         <div className="flex flex-col items-center justify-center h-64 text-gray-400 dark:text-gray-500">
             <BookmarkFilledIcon className="w-24 h-24" />
             <h2 className="text-2xl font-bold mt-4">No bookmarks yet</h2>
             <p className="mt-1">Use the star icon in the address bar to save pages.</p>
        </div>
      )}
    </div>
  );
};