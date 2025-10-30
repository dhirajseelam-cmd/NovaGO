import React, { useState } from 'react';
import type { AgentState, AgentStep } from '../types';
import { AgentIcon, SendIcon } from '../constants';

interface AgentViewProps {
  agentState: AgentState;
  onObjectiveSubmit: (objective: string) => void;
}

const WelcomeScreen: React.FC<{ onSubmit: (objective: string) => void }> = ({ onSubmit }) => {
    const [input, setInput] = useState('');
    
    const handleSend = () => {
        if (input.trim()) {
            onSubmit(input);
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
        <div className="flex flex-col h-full items-center justify-center p-4">
            <AgentIcon className="w-24 h-24 text-cyan-500 dark:text-cyan-400" />
            <h1 className="text-4xl font-bold text-gray-700 dark:text-gray-300 mt-6">Agent Mode</h1>
            <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Give the AI an objective, and it will create and execute a plan.</p>

            <div className="w-full max-w-2xl mt-8">
                <div className="relative">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="e.g., Find the price of the Google Pixel 8 and check its availability on Amazon."
                        rows={2}
                        className="w-full bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-lg py-3 pl-4 pr-14 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none border border-gray-300 dark:border-gray-700 shadow-lg"
                    />
                    <button 
                        onClick={handleSend} 
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-cyan-600 hover:bg-cyan-500 rounded-full p-2.5 transition-colors text-white disabled:bg-gray-400 dark:disabled:bg-gray-600" 
                        disabled={!input.trim()}
                    >
                        <SendIcon className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    );
};

const PlanStep: React.FC<{ step: AgentStep }> = ({ step }) => {
    const getStatusColor = () => {
        switch(step.status) {
            case 'RUNNING': return 'bg-yellow-500 animate-pulse';
            case 'COMPLETED': return 'bg-green-500';
            case 'FAILED': return 'bg-red-500';
            default: return 'bg-gray-400 dark:bg-gray-600';
        }
    };
    return (
        <div className="p-3 bg-gray-100 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
                <div className={`w-4 h-4 rounded-full ${getStatusColor()}`}></div>
                <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">{step.action}: <span className="font-normal text-gray-600 dark:text-gray-400">{step.details}</span></p>
                </div>
            </div>
            {step.result && (
                <div className="mt-2 pl-7 text-xs text-gray-500 dark:text-gray-500 bg-black/5 dark:bg-black/20 p-2 rounded-md overflow-x-auto">
                   <pre className="whitespace-pre-wrap font-mono">Result: {step.result}</pre>
                </div>
            )}
        </div>
    );
};

export const AgentView: React.FC<AgentViewProps> = ({ agentState, onObjectiveSubmit }) => {
    if (agentState.status === 'IDLE') {
        return <WelcomeScreen onSubmit={onObjectiveSubmit} />;
    }

    const { objective, plan, status, finalResult, logs } = agentState;
    
    return (
        <div className="flex h-full bg-white dark:bg-gray-800">
            {/* Left Panel: Plan */}
            <div className="w-1/3 border-r border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-bold">Objective</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{objective}</p>
                </div>
                 <div className="p-4 flex-grow overflow-y-auto">
                    <h3 className="font-bold mb-3">Plan</h3>
                    <div className="space-y-3">
                        {plan.map(step => <PlanStep key={step.step} step={step} />)}
                    </div>
                </div>
            </div>

            {/* Right Panel: Execution / Results */}
            <div className="w-2/3 p-4 overflow-y-auto flex flex-col">
                <div className="flex items-center gap-3 mb-4 flex-shrink-0">
                    <h2 className="text-lg font-bold">Execution Status:</h2>
                    <span className="px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300">{status}</span>
                </div>

                 <div className="bg-gray-900 text-white font-mono text-xs rounded-lg p-4 flex-grow overflow-y-auto">
                    {logs.map((log, i) => <p key={i} className="whitespace-pre-wrap">&gt; {log}</p>)}
                    {status === 'FINISHED' && (
                        <>
                            <p className="mt-4 text-green-400">&gt; Objective Complete.</p>
                            <div className="mt-4 p-4 bg-black/50 rounded">
                                <h4 className="font-bold text-green-300 mb-2">Final Answer:</h4>
                                <p className="whitespace-pre-wrap text-green-200">{finalResult}</p>
                            </div>
                        </>
                    )}
                    {status === 'ERROR' && <p className="mt-4 text-red-400">&gt; Agent Failed: {finalResult}</p>}
                </div>
            </div>
        </div>
    );
};
