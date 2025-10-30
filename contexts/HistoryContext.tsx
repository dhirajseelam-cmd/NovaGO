import React, { createContext, useState, useEffect, ReactNode, useCallback, useContext } from 'react';
import type { HistoryEntry } from '../types';
import { AuthContext } from './AuthContext';

interface HistoryContextType {
  history: HistoryEntry[];
  addHistoryEntry: (entry: HistoryEntry) => void;
  removeHistoryEntry: (id: string) => void;
  clearHistory: () => void;
}

export const HistoryContext = createContext<HistoryContextType>({
  history: [],
  addHistoryEntry: () => {},
  removeHistoryEntry: () => {},
  clearHistory: () => {},
});

export const HistoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const getStorageKey = useCallback(() => currentUser ? `novago-history-${currentUser.id}` : null, [currentUser]);

  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        const storedHistory = localStorage.getItem(storageKey);
        if (storedHistory) {
          setHistory(JSON.parse(storedHistory));
        } else {
          setHistory([]);
        }
      } catch (error) {
        console.error('Could not load history from local storage', error);
      }
    } else {
      setHistory([]);
    }
  }, [currentUser, getStorageKey]);

  const saveHistory = useCallback((newHistory: HistoryEntry[]) => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(newHistory));
        setHistory(newHistory);
      } catch (error) {
        console.error('Could not save history to local storage', error);
      }
    }
  }, [getStorageKey]);

  const addHistoryEntry = useCallback((entry: HistoryEntry) => {
    setHistory(prevHistory => {
      const lastEntry = prevHistory[prevHistory.length - 1];
      if (lastEntry?.url === entry.url) {
        return prevHistory;
      }
      const newHistory = [...prevHistory, entry];
      saveHistory(newHistory);
      return newHistory;
    });
  }, [saveHistory]);

  const removeHistoryEntry = useCallback((id: string) => {
    setHistory(prevHistory => {
      const newHistory = prevHistory.filter(item => item.id !== id);
      saveHistory(newHistory);
      return newHistory;
    });
  }, [saveHistory]);

  const clearHistory = useCallback(() => {
    saveHistory([]);
  }, [saveHistory]);

  return (
    <HistoryContext.Provider value={{ history, addHistoryEntry, removeHistoryEntry, clearHistory }}>
      {children}
    </HistoryContext.Provider>
  );
};
