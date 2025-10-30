import React, { useState } from 'react';
import type { LLM, ClashState } from '../types';
import { QuadrantView } from './QuadrantView';
import { SendIcon } from '../constants';

interface AIClashViewProps {
  clashState: ClashState;
  onClashQuery: (query: string) => void;
}

const AGENTS: LLM[] = ['gemini', 'chatgpt', 'grok', 'perplexity'];

export const AIClashView: React.FC<AIClashViewProps> = ({ clashState, onClashQuery }) => {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      onClashQuery(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isAnyLoading = Object.values(clashState.loading).some(Boolean);

  return (
    <div className="flex flex-col h-full bg-gray-100 dark:bg-gray-900">
      <div className="flex-grow p-2 grid grid-cols-2 grid-rows-2 gap-2">
        {AGENTS.map(agent => (
          <QuadrantView
            key={agent}
            llm={agent}
            response={clashState.responses[agent]}
            isLoading={clashState.loading[agent]}
          />
        ))}
      </div>
      <div className="bg-white dark:bg-gray-800 p-4 border-t border-gray-200 dark:border-gray-600">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask all agents..."
            rows={1}
            className="w-full bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none border border-gray-300 dark:border-gray-700"
            disabled={isAnyLoading}
          />
          <button 
            onClick={handleSend} 
            className="bg-blue-600 hover:bg-blue-500 rounded-full p-3 transition-colors text-white disabled:bg-gray-400 dark:disabled:bg-gray-600" 
            disabled={!input.trim() || isAnyLoading}
          >
            <SendIcon className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
