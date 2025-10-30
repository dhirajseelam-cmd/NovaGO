import React from 'react';
import type { PageContent, ChatMessage, LLM, ClashState, AgentState } from '../types';
import { NovaGoIcon, GoogleIcon, BingIcon, DuckDuckGoIcon } from '../constants';
import { HubView } from './HubView';
import { ChatView } from './ChatView';
import { HistoryView } from './HistoryView';
import { DownloadsView } from './DownloadsView';
import { ExtensionsView } from './ExtensionsView';
import { PasswordsView } from './PasswordsView';
import { HomescreenView } from './HomescreenView';
import { BookmarksView } from './BookmarksView';
import { AIClashView } from './AIClashView';
import { AgentView } from './AgentView';


interface WebViewProps {
  content: PageContent;
  url: string;
  chatHistory: ChatMessage[];
  clashState: ClashState;
  agentState: AgentState;
  onNavigate: (query: string) => void;
  onSendMessage: (message: string, llm: LLM) => void;
  onClashQuery: (query: string) => void;
  onAgentObjective: (objective: string) => void;
}

const LoadingView: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
    <NovaGoIcon className="w-16 h-16 animate-pulse text-blue-500" />
    <p className="mt-4 text-lg">Loading content...</p>
  </div>
);

const ErrorView: React.FC<{ error: string }> = ({ error }) => (
  <div className="flex flex-col items-center justify-center h-full text-red-500 dark:text-red-400 p-8 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
    <h2 className="text-2xl font-semibold">Oops! Something went wrong.</h2>
    <p className="mt-2 text-center bg-red-100 dark:bg-red-900/50 p-4 rounded-md">{error}</p>
  </div>
);

const PageView: React.FC<{ content: PageContent }> = ({ content }) => {
  const { headline, mainContent, keyPoints, imageUrl } = content;
  return (
    <div className="p-4 sm:p-8 max-w-4xl mx-auto">
      <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg shadow-lg overflow-hidden">
        <article className="p-6 md:p-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4 leading-tight">{headline}</h1>
          
          {imageUrl && <img src={imageUrl} alt={headline} className="w-full object-cover rounded-lg my-6 shadow-md" />}
          
          <div className="prose prose-lg dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
            {mainContent}
          </div>

          {keyPoints && keyPoints.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">Key Takeaways</h2>
              <ul className="space-y-3 list-disc list-inside">
                {keyPoints.map((point, index) => (
                  <li key={index} className="text-gray-600 dark:text-gray-400">{point}</li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};

const SearchEngineIcons = {
  google: GoogleIcon,
  bing: BingIcon,
  duckduckgo: DuckDuckGoIcon,
};

const SearchResult: React.FC<{ item: any; onNavigate: (query: string) => void; }> = ({ item, onNavigate }) => (
  <div className="mb-6">
    <a
      href="#"
      onClick={(e) => { e.preventDefault(); onNavigate(item.url); }}
      className="text-xl text-blue-700 dark:text-blue-400 hover:underline"
    >
      {item.title}
    </a>
    <p className="text-sm text-green-700 dark:text-green-500">{item.url}</p>
    <p className="text-gray-600 dark:text-gray-400 mt-1">{item.snippet}</p>
  </div>
);


const SearchView: React.FC<{ content: PageContent; onNavigate: (query: string) => void; }> = ({ content, onNavigate }) => {
  const { answerSummary, results, searchEngine = 'google' } = content;
  const SearchEngineIcon = SearchEngineIcons[searchEngine];
  const searchEngineName = searchEngine.charAt(0).toUpperCase() + searchEngine.slice(1);

  return (
  <div className="p-4 sm:p-8 max-w-4xl mx-auto">
     <div className="flex items-center gap-3 mb-6">
        <SearchEngineIcon className="w-8 h-8" />
        <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100">{searchEngineName} Search</h2>
      </div>

    {answerSummary && (
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg shadow-md p-6 mb-8 border border-gray-200 dark:border-gray-700">
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{answerSummary}</p>
      </div>
    )}

    <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-lg shadow-lg p-6">
      {results && results.map((item, index) => (
        <SearchResult key={index} item={item} onNavigate={onNavigate} />
      ))}
    </div>
  </div>
  )
};

const IframeView: React.FC<{ url: string }> = ({ url }) => (
  <div className="w-full h-full flex flex-col bg-white dark:bg-gray-700">
    <div className="bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 text-xs text-center p-1 flex-shrink-0">
      Note: Some websites may not load due to their security policies (X-Frame-Options).
    </div>
    <iframe
      src={url}
      className="w-full h-full border-0 flex-grow"
      title="Web Content"
      sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-modals"
    />
  </div>
);

export const WebView: React.FC<WebViewProps> = ({ content, url, chatHistory, clashState, agentState, onNavigate, onSendMessage, onClashQuery, onAgentObjective }) => {
  switch (content.type) {
    case 'LOADING':
      return <LoadingView />;
    case 'HOMESCREEN':
      return <HomescreenView onNavigate={onNavigate} />;
    case 'ERROR':
      return <ErrorView error={content.error || 'An unknown error occurred.'} />;
    case 'PAGE':
      return <PageView content={content} />;
    case 'WEB_PAGE':
      return <IframeView url={url} />;
    case 'SEARCH':
      return <SearchView content={content} onNavigate={onNavigate} />;
    case 'HUB':
      return <HubView onNavigate={onNavigate} />;
    case 'CHAT':
      return <ChatView llm={content.llm!} chatHistory={chatHistory} onSendMessage={onSendMessage} />;
    case 'AI_CLASH':
      return <AIClashView clashState={clashState} onClashQuery={onClashQuery} />;
    case 'AGENT':
      return <AgentView agentState={agentState} onObjectiveSubmit={onAgentObjective} />;
    case 'HISTORY':
      return <HistoryView onNavigate={onNavigate} />;
    case 'DOWNLOADS':
      return <DownloadsView />;
    case 'EXTENSIONS':
      return <ExtensionsView />;
    case 'PASSWORDS':
      return <PasswordsView />;
    case 'BOOKMARKS':
      return <BookmarksView onNavigate={onNavigate} />;
    default:
      return <HomescreenView onNavigate={onNavigate} />;
  }
};