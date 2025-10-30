import React, { useState, useContext } from 'react';
import type { LLM } from '../types';
import { GeminiIcon, ChatGPTIcon, GrokIcon, PerplexityIcon, SettingsIcon } from '../constants';
import { ApiKeyModal } from './ApiKeyModal';
import { ApiKeyContext } from '../contexts/ApiKeyContext';

interface HubViewProps {
  onNavigate: (query: string) => void;
}

const AGENTS: { id: LLM; name: string; description: string; Icon: React.FC<any>; color: string; requiresKey?: boolean }[] = [
  { id: 'gemini', name: 'Gemini', description: 'Google\'s creative and helpful collaborator.', Icon: GeminiIcon, color: 'from-blue-500 to-purple-500' },
  { id: 'chatgpt', name: 'ChatGPT', description: 'OpenAI\'s powerful and versatile language model.', Icon: ChatGPTIcon, color: 'from-green-400 to-teal-400', requiresKey: true },
  { id: 'grok', name: 'Grok', description: 'xAI\'s model with a rebellious streak and real-time knowledge.', Icon: GrokIcon, color: 'from-indigo-500 to-purple-600', requiresKey: true },
  { id: 'perplexity', name: 'Perplexity', description: 'An AI-powered search engine for direct answers.', Icon: PerplexityIcon, color: 'from-sky-400 to-cyan-300', requiresKey: true },
];

const AgentCard: React.FC<{ agent: typeof AGENTS[0]; onSelect: () => void; hasKey: boolean }> = ({ agent, onSelect, hasKey }) => (
    <div 
        className={`bg-white dark:bg-gray-800 rounded-lg p-6 flex flex-col items-center text-center border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all transform hover:-translate-y-1 cursor-pointer shadow-lg`}
        onClick={onSelect}
    >
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 bg-gradient-to-br ${agent.color}`}>
            <agent.Icon className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{agent.name}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 flex-grow mb-4">{agent.description}</p>
        {!hasKey && agent.requiresKey && (
            <span className="text-xs text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/50 px-2 py-1 rounded-full">API Key needed</span>
        )}
    </div>
);


export const HubView: React.FC<HubViewProps> = ({ onNavigate }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { apiKeys } = useContext(ApiKeyContext);

  const handleSelectAgent = (llm: LLM) => {
    onNavigate(`novago://chat/${llm}`);
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <ApiKeyModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">LLM Hub</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Select an AI agent to start a conversation.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="p-3 rounded-full bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
          aria-label="API Key Settings"
        >
          <SettingsIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {AGENTS.map(agent => (
            <AgentCard 
                key={agent.id} 
                agent={agent}
                onSelect={() => handleSelectAgent(agent.id)}
                hasKey={!agent.requiresKey || !!apiKeys[agent.id as keyof typeof apiKeys]}
            />
        ))}
      </div>
    </div>
  );
};