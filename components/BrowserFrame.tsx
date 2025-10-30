import React, { useState, useCallback, useContext, useEffect, useRef } from 'react';
// FIX: Import ChatMessage to use for type annotation.
import type { Tab as TabType, LLM, SearchEngine, ClashState, AgentState, AgentStep, ChatMessage } from '../types';
import { 
  handleNavigationQuery, 
  sendMessageToGemini, 
  sendMessageToChatGPT, 
  sendMessageToGrok, 
  sendMessageToPerplexity,
  createAgentPlan,
  fetchSearchResults,
  fetchUrlContent,
  summarizeText,
  generateFinalAnswer
} from '../services/geminiService';
import { AddressBar } from './AddressBar';
import { WebView } from './WebView';
import { Tab } from './Tab';
import { PlusIcon, MainMenuIcon, UserIcon } from '../constants';
import { ApiKeyContext } from '../contexts/ApiKeyContext';
import { HistoryContext } from '../contexts/HistoryContext';
import { MainMenu } from './MainMenu';
import { AuthContext } from '../contexts/AuthContext';
import { UserProfilePopover } from './UserProfilePopover';
import { CustomizationContext } from '../contexts/CustomizationContext';
import { BookmarkContext } from '../contexts/BookmarkContext';

const initialClashState: ClashState = {
  query: '',
  responses: { gemini: '', chatgpt: '', grok: '', perplexity: '' },
  loading: { gemini: false, chatgpt: false, grok: false, perplexity: false },
};

const initialAgentState: AgentState = {
  objective: '',
  plan: [],
  currentStepIndex: -1,
  status: 'IDLE',
  logs: [],
  finalResult: '',
};

const createNewTab = (isPrivate = false): TabType => ({
  id: Date.now().toString(),
  title: isPrivate ? 'Private Tab' : 'New Tab',
  url: '',
  content: { type: 'HOMESCREEN' },
  history: [''],
  historyIndex: 0,
  chatHistory: [],
  isPrivate,
  clashState: initialClashState,
  agentState: initialAgentState,
});

const BrowserFrame: React.FC = () => {
  const [tabs, setTabs] = useState<TabType[]>([createNewTab()]);
  const [activeTabId, setActiveTabId] = useState<string>(tabs[0].id);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [searchEngine, setSearchEngine] = useState<SearchEngine>('google');
  const { apiKeys } = useContext(ApiKeyContext);
  const { addHistoryEntry } = useContext(HistoryContext);
  const { currentUser } = useContext(AuthContext);
  const { settings } = useContext(CustomizationContext);
  const { addBookmark, removeBookmark, isBookmarked } = useContext(BookmarkContext);
  
  const menuRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const agentExecutionRef = useRef<string>('');

  const activeTab = tabs.find(tab => tab.id === activeTabId)!;
  const isCurrentPageBookmarked = isBookmarked(activeTab.url);
  const isCurrentPageBookmarkable = ['PAGE', 'SEARCH', 'WEB_PAGE'].includes(activeTab.content.type);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const updateTab = useCallback((tabId: string, updates: Partial<TabType>) => {
    setTabs(tabs => tabs.map(tab => (tab.id === tabId ? { ...tab, ...updates } : tab)));
  }, []);

  const handleNavigate = useCallback(async (query: string) => {
    const tabId = activeTabId;
    const currentTab = tabs.find(t => t.id === tabId);
    if (!currentTab) return;

    updateTab(tabId, { content: { type: 'LOADING' }, url: query });
    const { content, title, url } = await handleNavigationQuery(query, searchEngine);

    let finalContent = content;
    let finalTitle = title;
    
    if(content.type === 'WEB_PAGE') {
      // Don't fetch content for iframe, just show it
    } else if (content.type !== 'SEARCH' && content.type !== 'ERROR' && url.startsWith('https')) {
      const pageResult = await fetchUrlContent(url);
      finalContent = pageResult.content;
      finalTitle = pageResult.title;
    }
    
    setTabs(prevTabs => {
      const newHistory = [...currentTab.history.slice(0, currentTab.historyIndex + 1), url];
      const newHistoryIndex = newHistory.length - 1;

      const updatedTabs = prevTabs.map(tab =>
        tab.id === tabId
          ? { ...tab, content: finalContent, title: finalTitle, url, history: newHistory, historyIndex: newHistoryIndex }
          : tab
      );

      if (!currentTab.isPrivate && url) {
        addHistoryEntry({ id: `${Date.now()}-${url}`, url, title: finalTitle, timestamp: Date.now() });
      }
      return updatedTabs;
    });
  }, [activeTabId, tabs, searchEngine, addHistoryEntry, updateTab]);
  
  const handleSendMessage = useCallback(async (message: string, llm: LLM) => {
    const tabId = activeTabId;
    const currentTab = tabs.find(t => t.id === tabId);
    if (!currentTab) return;

    // FIX: Explicitly type userMessage as ChatMessage to prevent type widening of the 'role' property.
    const userMessage: ChatMessage = { role: 'user', content: message };
    const updatedHistory = [...currentTab.chatHistory, userMessage];
    updateTab(tabId, { chatHistory: updatedHistory });

    let responseContent = 'An error occurred.';
    try {
      switch (llm) {
        case 'gemini':
          responseContent = await sendMessageToGemini(tabId, message);
          break;
        case 'chatgpt':
          responseContent = await sendMessageToChatGPT(apiKeys.chatgpt, message);
          break;
        case 'grok':
           responseContent = await sendMessageToGrok(apiKeys.grok, message);
           break;
        case 'perplexity':
            responseContent = await sendMessageToPerplexity(apiKeys.perplexity, message);
            break;
      }
    } catch (error) {
      console.error(error);
      responseContent = error instanceof Error ? error.message : "Sorry, something went wrong.";
    }

    // FIX: Explicitly type modelMessage as ChatMessage to prevent type widening of the 'role' property.
    const modelMessage: ChatMessage = { role: 'model', content: responseContent };
    setTabs(prevTabs => prevTabs.map(tab =>
        tab.id === tabId
            ? { ...tab, chatHistory: [...updatedHistory, modelMessage] }
            : tab
    ));
  }, [activeTabId, tabs, apiKeys, updateTab]);
  
  const handleClashQuery = async (query: string) => {
      const setLoadingState = (llm: LLM, isLoading: boolean) => {
          updateTab(activeTab.id, {
              clashState: {
                  ...activeTab.clashState,
                  loading: { ...activeTab.clashState.loading, [llm]: isLoading }
              }
          });
      };
      const setResponseState = (llm: LLM, response: string) => {
          setTabs(tabs => tabs.map(tab => {
              if (tab.id !== activeTabId) return tab;
              const newResponses = { ...tab.clashState.responses, [llm]: response };
              return { ...tab, clashState: { ...tab.clashState, responses: newResponses } };
          }));
      };

      updateTab(activeTab.id, { clashState: { ...initialClashState, query } });

      const models: LLM[] = ['gemini', 'chatgpt', 'grok', 'perplexity'];
      models.forEach(llm => setLoadingState(llm, true));

      const promises = [
          sendMessageToGemini(activeTab.id, query).then(res => ({ llm: 'gemini', res })),
          sendMessageToChatGPT(apiKeys.chatgpt, query).then(res => ({ llm: 'chatgpt', res })),
          sendMessageToGrok(apiKeys.grok, query).then(res => ({ llm: 'grok', res })),
          sendMessageToPerplexity(apiKeys.perplexity, query).then(res => ({ llm: 'perplexity', res })),
      ];

      for (const promise of promises) {
          try {
              const { llm, res } = await promise;
              setResponseState(llm as LLM, res);
          } catch (error: any) {
              setResponseState(error.llm, error.message || 'An error occurred.');
          } finally {
              const { llm } = await promise.catch(e => e); // get llm even on failure
              if (llm) setLoadingState(llm as LLM, false);
          }
      }
  };
  
  const executeAgentStep = async (step: AgentStep): Promise<string> => {
    try {
        switch (step.action) {
            case 'SEARCH': {
                const searchResult = await fetchSearchResults(step.details, searchEngine);
                if (searchResult.content.type === 'ERROR') throw new Error(searchResult.content.error);
                const simplifiedResults = searchResult.content.results?.map(r => ({ title: r.title, url: r.url, snippet: r.snippet.slice(0, 100) + '...' })).slice(0, 3) || [];
                return `Search results for "${step.details}":\n${JSON.stringify(simplifiedResults, null, 2)}`;
            }
            case 'GOTO_URL': {
                const pageContent = await fetchUrlContent(step.details);
                if (pageContent.content.type === 'ERROR') throw new Error(pageContent.content.error);
                return `Summary of ${step.details}:\nHeadline: ${pageContent.content.headline}\nContent: ${pageContent.content.mainContent?.slice(0, 200)}...`;
            }
            case 'SUMMARIZE': {
                const summary = await summarizeText(agentExecutionRef.current);
                return `Summary of context:\n${summary}`;
            }
            case 'ANSWER': {
                const finalAnswer = await generateFinalAnswer(activeTab.agentState.objective, agentExecutionRef.current);
                return finalAnswer;
            }
            default:
                throw new Error(`Unknown action: ${step.action}`);
        }
    } catch (error) {
        console.error(`Error executing step ${step.step}:`, error);
        throw error;
    }
  };

  useEffect(() => {
    const runAgent = async () => {
        if (!activeTab || activeTab.isPrivate || activeTab.agentState.status !== 'EXECUTING') return;

        const { plan, currentStepIndex } = activeTab.agentState;
        const nextStepIndex = currentStepIndex + 1;
        
        if (nextStepIndex >= plan.length) {
            updateTab(activeTab.id, {
                agentState: {
                    ...activeTab.agentState,
                    status: 'FINISHED',
                    logs: [...activeTab.agentState.logs, "Plan execution finished."]
                }
            });
            return;
        }

        const currentStep = plan[nextStepIndex];

        // FIX: Explicitly type the mapped array as AgentStep[] to prevent type widening of the 'status' property.
        const updatedPlanRunning: AgentStep[] = plan.map((s, i) => i === nextStepIndex ? { ...s, status: 'RUNNING' } : s);
        updateTab(activeTab.id, {
            agentState: {
                ...activeTab.agentState,
                plan: updatedPlanRunning,
                currentStepIndex: nextStepIndex,
                logs: [...activeTab.agentState.logs, `Executing step ${currentStep.step}: ${currentStep.action} - ${currentStep.details}`]
            }
        });

        try {
            const result = await executeAgentStep(currentStep);
            
            agentExecutionRef.current += `\n\n--- Step ${currentStep.step} Result ---\n${result}`;

            // FIX: Explicitly type the mapped array as AgentStep[] to prevent type widening of the 'status' property.
            const updatedPlanCompleted: AgentStep[] = updatedPlanRunning.map((s, i) => i === nextStepIndex ? { ...s, status: 'COMPLETED', result } : s);
            
            if (currentStep.action === 'ANSWER') {
                updateTab(activeTab.id, {
                    agentState: {
                        ...activeTab.agentState,
                        plan: updatedPlanCompleted,
                        finalResult: result,
                    }
                });
            } else {
                 updateTab(activeTab.id, {
                    agentState: {
                        ...activeTab.agentState,
                        plan: updatedPlanCompleted,
                    }
                });
            }

        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
            // FIX: Explicitly type the mapped array as AgentStep[] to prevent type widening of the 'status' property.
            const updatedPlanFailed: AgentStep[] = updatedPlanRunning.map((s, i) => i === nextStepIndex ? { ...s, status: 'FAILED', result: errorMessage } : s);
            updateTab(activeTab.id, {
                agentState: {
                    ...activeTab.agentState,
                    plan: updatedPlanFailed,
                    status: 'ERROR',
                    finalResult: `Failed at step ${currentStep.step}: ${errorMessage}`,
                    logs: [...activeTab.agentState.logs, `Error at step ${currentStep.step}: ${errorMessage}`]
                }
            });
        }
    };

    const timeoutId = setTimeout(runAgent, 1000);
    return () => clearTimeout(timeoutId);

  }, [tabs, activeTab?.id, activeTab?.agentState.status, activeTab?.agentState.currentStepIndex]);


  const handleAgentObjective = async (objective: string) => {
    if (!activeTab) return;
    agentExecutionRef.current = '';

    updateTab(activeTab.id, {
      agentState: {
        ...initialAgentState,
        objective,
        status: 'PLANNING',
        logs: ['Objective received. Generating plan...']
      }
    });

    try {
      const plan = await createAgentPlan(objective);
      updateTab(activeTab.id, {
        agentState: {
          ...activeTab.agentState,
          objective,
          plan,
          status: 'EXECUTING',
          logs: [...activeTab.agentState.logs, 'Plan generated successfully. Starting execution...']
        }
      });
    } catch (error) {
      updateTab(activeTab.id, {
        agentState: {
          ...activeTab.agentState,
          objective,
          status: 'ERROR',
          finalResult: 'Failed to generate a plan.',
          logs: [...activeTab.agentState.logs, 'Error: Failed to generate a plan.']
        }
      });
    }
  };
  
  const addTab = (isPrivate = false) => {
    const newTab = createNewTab(isPrivate);
    setTabs([...tabs, newTab]);
    setActiveTabId(newTab.id);
  };
  
  const closeTab = (tabId: string) => {
    const tabIndex = tabs.findIndex(tab => tab.id === tabId);
    let newActiveTabId = activeTabId;
  
    if (tabId === activeTabId) {
      if (tabs.length > 1) {
        newActiveTabId = tabs[tabIndex - 1]?.id || tabs[tabIndex + 1]?.id;
      }
    }
  
    const newTabs = tabs.filter(tab => tab.id !== tabId);
  
    if (newTabs.length === 0) {
      const newTab = createNewTab();
      setTabs([newTab]);
      setActiveTabId(newTab.id);
    } else {
      setTabs(newTabs);
      setActiveTabId(newActiveTabId);
    }
  };

  const handleBack = () => {
    if (activeTab.historyIndex > 0) {
      const newIndex = activeTab.historyIndex - 1;
      const url = activeTab.history[newIndex];
      updateTab(activeTab.id, { historyIndex: newIndex });
      handleNavigate(url);
    }
  };
  
  const handleForward = () => {
    if (activeTab.historyIndex < activeTab.history.length - 1) {
      const newIndex = activeTab.historyIndex + 1;
      const url = activeTab.history[newIndex];
      updateTab(activeTab.id, { historyIndex: newIndex });
      handleNavigate(url);
    }
  };

  const handleReload = () => {
    handleNavigate(activeTab.url);
  };

  const handleToggleBookmark = () => {
    if (isCurrentPageBookmarked) {
      removeBookmark(activeTab.url);
    } else {
      addBookmark({ url: activeTab.url, title: activeTab.title });
    }
  };

  if (!activeTab) return null; // Should not happen if tabs exist

  return (
    <div 
      className="h-full w-full rounded-none sm:rounded-lg shadow-2xl flex flex-col overflow-hidden border border-gray-400 dark:border-gray-700 bg-cover bg-center"
      style={{ backgroundImage: `url(${settings.background})` }}
    >
      <div className="bg-gray-200/80 dark:bg-gray-800/80 backdrop-blur-md">
        <header className="flex items-center gap-2 pt-2 px-2 flex-shrink-0">
          <div className="flex-grow flex items-end min-w-0">
            {tabs.map(tab => (
              <Tab
                key={tab.id}
                tab={tab}
                isActive={tab.id === activeTabId}
                onSelect={() => setActiveTabId(tab.id)}
                onClose={() => closeTab(tab.id)}
              />
            ))}
          </div>
          <button onClick={() => addTab()} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors" aria-label="New Tab">
            <PlusIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
        </header>
        <div className="flex items-center p-2">
           <AddressBar
            url={activeTab.url}
            onNavigate={handleNavigate}
            onBack={handleBack}
            onForward={handleForward}
            onReload={handleReload}
            canGoBack={activeTab.historyIndex > 0}
            canGoForward={activeTab.historyIndex < activeTab.history.length - 1}
            searchEngine={searchEngine}
            setSearchEngine={setSearchEngine}
            isBookmarked={isCurrentPageBookmarked}
            onToggleBookmark={handleToggleBookmark}
            isBookmarkable={isCurrentPageBookmarkable}
          />
          <div ref={profileRef} className="relative">
            <button onClick={() => setIsProfileOpen(p => !p)} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors" aria-label="User Profile">
              <UserIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
             {currentUser && <UserProfilePopover isOpen={isProfileOpen} user={currentUser} onClose={() => setIsProfileOpen(false)} />}
          </div>
           <div ref={menuRef} className="relative">
            <button onClick={() => setIsMenuOpen(p => !p)} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-gray-700 transition-colors" aria-label="Main Menu">
              <MainMenuIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <MainMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onNewTab={() => addTab()} onNewPrivateTab={() => addTab(true)} onNavigate={handleNavigate} />
          </div>
        </div>
      </div>
      <main className="flex-grow bg-black/20">
        <WebView
          content={activeTab.content}
          url={activeTab.url}
          chatHistory={activeTab.chatHistory}
          clashState={activeTab.clashState}
          agentState={activeTab.agentState}
          onNavigate={handleNavigate}
          onSendMessage={handleSendMessage}
          onClashQuery={handleClashQuery}
          onAgentObjective={handleAgentObjective}
        />
      </main>
    </div>
  );
};

export default BrowserFrame;