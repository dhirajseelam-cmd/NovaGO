import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, LLM } from '../types';
import { UserIcon, SendIcon, GeminiIcon, ChatGPTIcon, GrokIcon, PerplexityIcon } from '../constants';

interface ChatViewProps {
  llm: LLM;
  chatHistory: ChatMessage[];
  onSendMessage: (message: string, llm: LLM) => void;
}

const LLM_DETAILS: { [key in LLM]: { name: string; Icon: React.FC<any>, color: string, description: string } } = {
  gemini: { name: 'Gemini', Icon: GeminiIcon, color: 'text-blue-500', description: 'Chat with Google\'s creative and helpful partner.' },
  chatgpt: { name: 'ChatGPT', Icon: ChatGPTIcon, color: 'text-green-500', description: 'Interact with OpenAI\'s powerful language model.' },
  grok: { name: 'Grok', Icon: GrokIcon, color: 'text-purple-500', description: 'Explore with xAI\'s witty and rebellious AI.' },
  perplexity: { name: 'Perplexity', Icon: PerplexityIcon, color: 'text-teal-500', description: 'Get straight answers from the conversational search engine.' },
};

const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isModel = message.role === 'model';
  // Use a placeholder for model icon for now as we don't pass the specific LLM to the bubble
  const modelDetails = LLM_DETAILS['gemini']; 
  const Icon = isModel ? modelDetails.Icon : UserIcon;

  return (
    <div className="flex items-start gap-4">
      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${isModel ? 'bg-gray-200 dark:bg-gray-900' : 'bg-blue-600'}`}>
        <Icon className={`w-5 h-5 ${isModel ? modelDetails.color : 'text-white'}`} />
      </div>
      <div className="w-full">
        <p className={`text-sm font-bold mb-1 ${isModel ? 'text-gray-700 dark:text-gray-300' : 'text-gray-800 dark:text-gray-200'}`}>{isModel ? 'Model' : 'You'}</p>
        <div className={`p-4 rounded-lg w-full ${isModel ? 'bg-gray-100 dark:bg-gray-900' : 'bg-white dark:bg-gray-800'}`}>
            <p className="text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>
      </div>
    </div>
  );
};


export const ChatView: React.FC<ChatViewProps> = ({ llm, chatHistory, onSendMessage }) => {
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const llmDetails = LLM_DETAILS[llm];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input, llm);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-700">
      <div className="flex-grow p-4 sm:p-6 space-y-6 overflow-y-auto">
        {chatHistory.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
             <llmDetails.Icon className={`w-24 h-24 ${llmDetails.color}`} />
             <h1 className="text-4xl font-bold text-gray-700 dark:text-gray-300 mt-6">{llmDetails.name}</h1>
             <p className="mt-2 text-lg">{llmDetails.description}</p>
           </div>
        ) : (
          chatHistory.map((msg, index) => (
            <ChatBubble key={index} message={msg} />
          ))
        )}
        <div ref={chatEndRef} />
      </div>
      <div className="bg-white dark:bg-gray-800 p-4 border-t border-gray-200 dark:border-gray-600">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${llmDetails.name}...`}
            rows={1}
            className="w-full bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-lg py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none border border-gray-300 dark:border-gray-700"
          />
          <button onClick={handleSend} className="bg-blue-600 hover:bg-blue-500 rounded-full p-3 transition-colors text-white disabled:bg-gray-400 dark:disabled:bg-gray-600" disabled={!input.trim()}>
            <SendIcon className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};