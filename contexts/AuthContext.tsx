import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { User } from '../types';

interface AuthContextType {
  currentUser: User | null;
  // FIX: Changed semicolon to colon in parameter type definition.
  login: (username: string, password: string) => boolean;
  // FIX: Changed semicolon to colon in parameter type definition.
  signup: (username: string, password: string) => boolean;
  logout: () => void;
}

const USERS_STORAGE_KEY = 'novago-users';
const CURRENT_USER_STORAGE_KEY = 'novago-current-user';

export const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  login: () => false,
  signup: () => false,
  logout: () => {},
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
      if (storedUsers) {
        setUsers(JSON.parse(storedUsers));
      }
      const storedCurrentUser = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
      if (storedCurrentUser) {
        setCurrentUser(JSON.parse(storedCurrentUser));
      }
    } catch (error) {
      console.error('Could not load user data from local storage', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveUsers = (newUsers: User[]) => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(newUsers));
      setUsers(newUsers);
    } catch (error) {
      console.error('Could not save users to local storage', error);
    }
  };

  // FIX: Changed semicolon to colon in parameter type definition.
  const login = useCallback((username: string, password: string): boolean => {
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (user && user.password === password) {
      setCurrentUser(user);
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
      return true;
    }
    return false;
  }, [users]);

  // FIX: Changed semicolon to colon in parameter type definition.
  const signup = useCallback((username: string, password: string): boolean => {
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return false; // User already exists
    }
    const newUser: User = { id: Date.now().toString(), username, password };
    const newUsers = [...users, newUser];
    saveUsers(newUsers);
    setCurrentUser(newUser);
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(newUser));
    return true;
  }, [users]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  }, []);

  if (loading) {
      return null; // or a loading spinner
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
