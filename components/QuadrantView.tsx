import React from 'react';
import type { LLM } from '../types';
import { GeminiIcon, ChatGPTIcon, GrokIcon, PerplexityIcon } from '../constants';

interface QuadrantViewProps {
  llm: LLM;
  isLoading: boolean;
  response: string;
}

const LLM_DETAILS: { [key in LLM]: { name: string; Icon: React.FC<any>; color: string; } } = {
  gemini: { name: 'Gemini', Icon: GeminiIcon, color: 'text-blue-500' },
  chatgpt: { name: 'ChatGPT', Icon: ChatGPTIcon, color: 'text-green-500' },
  grok: { name: 'Grok', Icon: GrokIcon, color: 'text-purple-500' },
  perplexity: { name: 'Perplexity', Icon: PerplexityIcon, color: 'text-teal-500' },
};

const LoadingIndicator: React.FC = () => (
    <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
        <span className="ml-2">Thinking...</span>
      </div>
    </div>
);

export const QuadrantView: React.FC<QuadrantViewProps> = ({ llm, isLoading, response }) => {
  const details = LLM_DETAILS[llm];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
      <div className={`flex items-center gap-2 p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex-shrink-0`}>
        <details.Icon className={`w-5 h-5 ${details.color}`} />
        <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm">{details.name}</h3>
      </div>
      <div className="flex-grow overflow-y-auto p-4 text-sm text-gray-700 dark:text-gray-300">
        {isLoading ? (
          <LoadingIndicator />
        ) : (
          <p className="whitespace-pre-wrap">{response}</p>
        )}
      </div>
    </div>
  );
};
