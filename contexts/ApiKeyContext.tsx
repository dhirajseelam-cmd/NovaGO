import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import { AuthContext } from './AuthContext';

interface ApiKeys {
  chatgpt: string | null;
  grok: string | null;
  perplexity: string | null;
}

interface ApiKeyContextType {
  apiKeys: ApiKeys;
  setApiKeys: (keys: ApiKeys) => void;
}

const ApiKeyContext = createContext<ApiKeyContextType>({
  apiKeys: { chatgpt: null, grok: null, perplexity: null },
  setApiKeys: () => {},
});

const ApiKeyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useContext(AuthContext);
  const [apiKeys, setApiKeysState] = useState<ApiKeys>({
    chatgpt: null,
    grok: null,
    perplexity: null,
  });

  const getStorageKey = () => currentUser ? `novago-api-keys-${currentUser.id}` : null;

  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        const storedKeys = localStorage.getItem(storageKey);
        if (storedKeys) {
          setApiKeysState(JSON.parse(storedKeys));
        } else {
          setApiKeysState({ chatgpt: null, grok: null, perplexity: null });
        }
      } catch (error) {
        console.error('Could not load API keys from local storage', error);
      }
    } else {
      setApiKeysState({ chatgpt: null, grok: null, perplexity: null });
    }
  }, [currentUser]);

  const setApiKeys = (keys: ApiKeys) => {
    const storageKey = getStorageKey();
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(keys));
        setApiKeysState(keys);
      } catch (error) {
        console.error('Could not save API keys to local storage', error);
      }
    }
  };

  return (
    <ApiKeyContext.Provider value={{ apiKeys, setApiKeys }}>
      {children}
    </ApiKeyContext.Provider>
  );
};

export { ApiKeyContext, ApiKeyProvider };
