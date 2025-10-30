import React, { createContext, useState, useEffect, ReactNode, useCallback, useContext } from 'react';
import type { Bookmark } from '../types';
import { AuthContext } from './AuthContext';

interface BookmarkContextType {
  bookmarks: Bookmark[];
  addBookmark: (bookmark: Omit<Bookmark, 'id'>) => void;
  removeBookmark: (url: string) => void;
  isBookmarked: (url: string) => boolean;
}

export const BookmarkContext = createContext<BookmarkContextType>({
  bookmarks: [],
  addBookmark: () => {},
  removeBookmark: () => {},
  isBookmarked: () => false,
});

export const BookmarkProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  const getStorageKey = useCallback(() => currentUser ? `novago-bookmarks-${currentUser.id}` : null, [currentUser]);

  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        const storedBookmarks = localStorage.getItem(storageKey);
        setBookmarks(storedBookmarks ? JSON.parse(storedBookmarks) : []);
      } catch (error) {
        console.error('Could not load bookmarks from local storage', error);
      }
    } else {
      setBookmarks([]);
    }
  }, [currentUser, getStorageKey]);

  const saveBookmarks = useCallback((newBookmarks: Bookmark[]) => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(newBookmarks));
        setBookmarks(newBookmarks);
      } catch (error) {
        console.error('Could not save bookmarks to local storage', error);
      }
    }
  }, [getStorageKey]);

  const addBookmark = useCallback((bookmark: Omit<Bookmark, 'id'>) => {
    setBookmarks(prev => {
      if (prev.some(b => b.url === bookmark.url)) {
        return prev;
      }
      const newBookmark: Bookmark = { id: Date.now().toString(), ...bookmark };
      const newBookmarks = [...prev, newBookmark];
      saveBookmarks(newBookmarks);
      return newBookmarks;
    });
  }, [saveBookmarks]);

  const removeBookmark = useCallback((url: string) => {
    setBookmarks(prev => {
      const newBookmarks = prev.filter(b => b.url !== url);
      saveBookmarks(newBookmarks);
      return newBookmarks;
    });
  }, [saveBookmarks]);
  
  const isBookmarked = useCallback((url: string) => {
    return bookmarks.some(b => b.url === url);
  }, [bookmarks]);

  return (
    <BookmarkContext.Provider value={{ bookmarks, addBookmark, removeBookmark, isBookmarked }}>
      {children}
    </BookmarkContext.Provider>
  );
};