
export type LLM = 'gemini' | 'chatgpt' | 'grok' | 'perplexity';
export type SearchEngine = 'google' | 'bing' | 'duckduckgo';

export interface User {
  id: string;
  username: string;
  password: string;
}

// FIX: Made uri and title optional to match the type from @google/genai library.
export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}

export interface SearchResultItem {
  title: string;
  url: string;
  snippet: string;
}

export type AgentAction = 'SEARCH' | 'GOTO_URL' | 'SUMMARIZE' | 'ANSWER';

export interface AgentStep {
  step: number;
  action: AgentAction;
  details: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  result?: string;
}

export type AgentStatus = 'IDLE' | 'PLANNING' | 'EXECUTING' | 'FINISHED' | 'ERROR';

export interface AgentState {
  objective: string;
  plan: AgentStep[];
  currentStepIndex: number;
  status: AgentStatus;
  logs: string[];
  finalResult: string;
}

export type PageContent = {
  type: 'HOMESCREEN' | 'LOADING' | 'PAGE' | 'SEARCH' | 'ERROR' | 'HUB' | 'CHAT' | 'HISTORY' | 'DOWNLOADS' | 'EXTENSIONS' | 'PASSWORDS' | 'BOOKMARKS' | 'AI_CLASH' | 'AGENT' | 'WEB_PAGE';
  // for PAGE
  headline?: string;
  mainContent?: string;
  keyPoints?: string[];
  imageUrl?: string;
  // for SEARCH
  answerSummary?: string;
  results?: SearchResultItem[];
  // for ERROR
  error?: string;
  // for CHAT
  llm?: LLM;
  // for SEARCH
  searchEngine?: SearchEngine;
};

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface HistoryEntry {
  id: string;
  url: string;
  title: string;
  timestamp: number;
}

export interface Bookmark {
  id: string;
  url: string;
  title: string;
}

export interface ClashState {
  query: string;
  responses: Record<LLM, string>;
  loading: Record<LLM, boolean>;
}

export interface Tab {
  id: string;
  title: string;
  url: string;
  content: PageContent;
  history: string[];
  historyIndex: number;
  chatHistory: ChatMessage[];
  isPrivate: boolean;
  clashState: ClashState;
  agentState: AgentState;
}

export interface BackgroundOption {
  id: string;
  url: string;
  name: string;
  isCustom?: boolean;
}

export interface CustomizationSettings {
  theme: 'light' | 'dark';
  background: string;
  backgroundOptions: BackgroundOption[];
  showClock: boolean;
  showWeather: boolean;
  showShortcuts: boolean;
}