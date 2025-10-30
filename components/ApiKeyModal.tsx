import React, { useState, useContext, useEffect } from 'react';
import { ApiKeyContext } from '../contexts/ApiKeyContext';
import { CloseIcon } from '../constants';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose }) => {
  const { apiKeys, setApiKeys } = useContext(ApiKeyContext);
  const [localKeys, setLocalKeys] = useState(apiKeys);

  useEffect(() => {
    setLocalKeys(apiKeys);
  }, [apiKeys, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    setApiKeys(localKeys);
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLocalKeys(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md border border-gray-300 dark:border-gray-700 relative" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-3 right-3 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          <CloseIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        </button>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">API Key Settings</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Your keys are stored securely in your browser's local storage and are never sent to our servers.</p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="chatgpt">OpenAI (ChatGPT)</label>
            <input
              type="password"
              id="chatgpt"
              name="chatgpt"
              value={localKeys.chatgpt || ''}
              onChange={handleChange}
              placeholder="Enter your OpenAI API key"
              className="w-full bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="grok">Grok</label>
            <input
              type="password"
              id="grok"
              name="grok"
              value={localKeys.grok || ''}
              onChange={handleChange}
              placeholder="Enter your Grok API key"
              className="w-full bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300 dark:border-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="perplexity">Perplexity</label>
            <input
              type="password"
              id="perplexity"
              name="perplexity"
              value={localKeys.perplexity || ''}
              onChange={handleChange}
              placeholder="Enter your Perplexity API key"
              className="w-full bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300 dark:border-gray-600"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="py-2 px-4 rounded-md bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white transition-colors">Cancel</button>
          <button onClick={handleSave} className="py-2 px-4 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-colors">Save Keys</button>
        </div>
      </div>
    </div>
  );
};