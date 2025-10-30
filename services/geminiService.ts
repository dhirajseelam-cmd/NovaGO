import { GoogleGenAI, Type, Modality, Chat } from "@google/genai";
import { PageContent, LLM, ChatMessage, SearchEngine, AgentStep, AgentAction } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set for Gemini.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

// In-memory cache for chat sessions
const chatSessions = new Map<string, Chat>();

export const startChat = (tabId: string): void => {
  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
  });
  chatSessions.set(tabId, chat);
};

export const sendMessageToGemini = async (tabId: string, message: string): Promise<string> => {
  if (!chatSessions.has(tabId)) {
    startChat(tabId);
  }
  const chat = chatSessions.get(tabId)!;
  try {
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    console.error("Error sending message to Gemini:", error);
    return "Sorry, I encountered an error. Please try again.";
  }
};

export const sendMessageToChatGPT = async (apiKey: string | null, message: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
    if (!apiKey) return "ChatGPT API key not set in settings.";
    return `ChatGPT mock response for: "${message}"`;
};

export const sendMessageToGrok = async (apiKey: string | null, message: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    if (!apiKey) return "Grok API key not set in settings.";
    return `Grok mock response for: "${message}"`;
};

export const sendMessageToPerplexity = async (apiKey: string | null, message: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 1800));
    if (!apiKey) return "Perplexity API key not set in settings.";
    return `Perplexity mock response for: "${message}"`;
};

export const createAgentPlan = async (objective: string): Promise<AgentStep[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Objective: "${objective}"`,
            config: {
                // FIX: `systemInstruction` must be a part of the `config` object.
                systemInstruction: `You are a web agent planner. Based on the user's objective, create a step-by-step plan. The available actions are: SEARCH, GOTO_URL, SUMMARIZE, ANSWER. For SEARCH and GOTO_URL, the 'details' field must be a valid search query or a URL. For SUMMARIZE, it should be context to summarize. For ANSWER, it should be the final question to answer. Return the plan as a valid JSON array of steps.`,
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            step: { type: Type.INTEGER },
                            action: { type: Type.STRING },
                            details: { type: Type.STRING },
                        },
                        required: ['step', 'action', 'details']
                    }
                }
            }
        });
        const planData = JSON.parse(response.text);
        return planData.map((step: any) => ({ ...step, status: 'PENDING' }));

    } catch (error) {
        console.error("Error creating agent plan:", error);
        throw new Error("Failed to create a plan for the objective.");
    }
};


const URL_REGEX = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/i;
const HUB_REGEX = /^novago:\/\/hub\/?$/i;
const HISTORY_REGEX = /^novago:\/\/history\/?$/i;
const DOWNLOADS_REGEX = /^novago:\/\/downloads\/?$/i;
const EXTENSIONS_REGEX = /^novago:\/\/extensions\/?$/i;
const PASSWORDS_REGEX = /^novago:\/\/passwords\/?$/i;
const BOOKMARKS_REGEX = /^novago:\/\/bookmarks\/?$/i;
const CLASH_REGEX = /^novago:\/\/clash\/?$/i;
const AGENT_REGEX = /^novago:\/\/agent\/?$/i;
const CHAT_REGEX = /^novago:\/\/chat\/(\w+)\/?$/i;

export const handleNavigationQuery = async (query: string, searchEngine: SearchEngine): Promise<{ content: PageContent; title: string; url: string }> => {
  const hubMatch = query.match(HUB_REGEX);
  if (hubMatch) {
    return {
      content: { type: 'HUB' },
      title: 'LLM Hub',
      url: 'novago://hub'
    };
  }
  
  const historyMatch = query.match(HISTORY_REGEX);
  if (historyMatch) {
    return {
      content: { type: 'HISTORY' },
      title: 'History',
      url: 'novago://history'
    };
  }

  const downloadsMatch = query.match(DOWNLOADS_REGEX);
  if (downloadsMatch) {
    return {
      content: { type: 'DOWNLOADS' },
      title: 'Downloads',
      url: 'novago://downloads'
    };
  }

  const extensionsMatch = query.match(EXTENSIONS_REGEX);
  if (extensionsMatch) {
    return {
      content: { type: 'EXTENSIONS' },
      title: 'Extensions',
      url: 'novago://extensions'
    };
  }

  const passwordsMatch = query.match(PASSWORDS_REGEX);
  if (passwordsMatch) {
    return {
      content: { type: 'PASSWORDS' },
      title: 'Passwords',
      url: 'novago://passwords'
    };
  }
  
  const bookmarksMatch = query.match(BOOKMARKS_REGEX);
  if (bookmarksMatch) {
    return {
      content: { type: 'BOOKMARKS' },
      title: 'Bookmarks',
      url: 'novago://bookmarks'
    };
  }

  const clashMatch = query.match(CLASH_REGEX);
  if (clashMatch) {
    return {
      content: { type: 'AI_CLASH' },
      title: 'AI Clash',
      url: 'novago://clash'
    };
  }
  
  const agentMatch = query.match(AGENT_REGEX);
  if (agentMatch) {
    return {
      content: { type: 'AGENT' },
      title: 'Agent Mode',
      url: 'novago://agent'
    };
  }

  const chatMatch = query.match(CHAT_REGEX);
  if (chatMatch) {
    const llm = chatMatch[1] as LLM;
    const title = `${llm.charAt(0).toUpperCase() + llm.slice(1)} Chat`;
    return {
      content: { type: 'CHAT', llm },
      title: title,
      url: `novago://chat/${llm}`
    };
  }

  if (URL_REGEX.test(query)) {
    const normalizedUrl = query.startsWith('http://') || query.startsWith('https://') ? query : `https://${query}`;
    return {
      content: { type: 'WEB_PAGE' },
      title: query,
      url: normalizedUrl
    };
  }
  
  const result = await fetchSearchResults(query, searchEngine);
  return { ...result, url: query };
};

export const fetchUrlContent = async (url: string): Promise<{ content: PageContent; title: string }> => {
   try {
    const contentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the content of the website at the URL: ${url}. Provide a suitable page title, a main headline, a detailed summary for the main content (at least 3 paragraphs), and 3-5 key takeaways as an array of strings.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'A short, descriptive title for the webpage.' },
            headline: { type: Type.STRING, description: 'The main headline of the article or page.' },
            main_content: { type: Type.STRING, description: 'A detailed summary of the content, written in well-structured paragraphs.' },
            key_points: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'A list of 3 to 5 key points or takeaways from the content.'
            }
          },
          required: ['title', 'headline', 'main_content', 'key_points'],
        },
      },
    });

    const { title, headline, main_content, key_points } = JSON.parse(contentResponse.text);

    const imageResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { text: `Generate a realistic, high-quality image that looks like a modern website hero image or lead article image related to the headline: "${headline}"` },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });
    
    let imageUrl = '';
    for (const part of imageResponse.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        imageUrl = `data:image/png;base64,${base64ImageBytes}`;
      }
    }

    if (!imageUrl) {
      throw new Error("Image generation failed.");
    }
    
    return {
      content: {
        type: 'PAGE',
        headline: headline,
        mainContent: main_content,
        keyPoints: key_points,
        imageUrl,
      },
      title: title || 'Untitled'
    };
  } catch (error) {
     console.error("Error fetching URL content:", error);
     const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
     return {
       content: {
         type: 'ERROR',
         error: `Failed to fetch content for "${url}". ${errorMessage}`,
       },
       title: "Error"
     };
   }
};

export const fetchSearchResults = async (query: string, searchEngine: SearchEngine): Promise<{ content: PageContent; title: string }> => {
  try {
    // Step 1: Get search results as unstructured text using the googleSearch tool.
    const searchResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Using your search tool, perform a web search for "${query}". Provide a direct summary answer if applicable, along with a list of the top 5 organic search results. For each result, include its title, URL, and a descriptive snippet.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const unstructuredText = searchResponse.text;
    if (!unstructuredText) {
        throw new Error("The initial search call returned no text.");
    }

    // Step 2: Parse the unstructured text into the desired JSON format.
    const jsonParsingResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `From the following text, extract a direct summary answer (like a featured snippet) and a list of the top 5 search results. For each result, provide a title, URL, and a descriptive snippet.\n\nText to parse:\n${unstructuredText}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answer_summary: {
              type: Type.STRING,
              description: 'A direct, concise summary answering the query, like a featured snippet. Can be an empty string if not applicable.'
            },
            search_results: {
              type: Type.ARRAY,
              description: 'A list of the top 5 search results.',
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  url: { type: Type.STRING },
                  snippet: { type: Type.STRING, description: 'A short paragraph describing the content of the linked page.' }
                },
                required: ['title', 'url', 'snippet']
              }
            }
          },
          required: ['answer_summary', 'search_results']
        }
      },
    });
    
    const { answer_summary, search_results } = JSON.parse(jsonParsingResponse.text);
    const searchEngineName = searchEngine.charAt(0).toUpperCase() + searchEngine.slice(1);
    
    return {
      content: {
        type: 'SEARCH',
        answerSummary: answer_summary,
        results: search_results,
        searchEngine,
      },
      title: `${query} - ${searchEngineName} Search`
    };
  } catch (error) {
    console.error("Error fetching search results:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    return {
      content: {
        type: 'ERROR',
        error: `Failed to fetch search results for "${query}". ${errorMessage}`,
      },
      title: "Error"
    };
  }
};

export const summarizeText = async (text: string): Promise<string> => {
    if (!text || text.trim().length === 0) {
        return "No text provided to summarize.";
    }
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Please provide a concise summary of the following text:\n\n${text}`,
            config: {
                systemInstruction: `You are a summarization expert.`,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error summarizing text:", error);
        return "Failed to summarize text.";
    }
};

export const generateFinalAnswer = async (objective: string, context: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: `Based on the following objective and the context gathered, provide a final, comprehensive answer.\n\nObjective: ${objective}\n\nContext:\n${context}`,
            config: {
                 systemInstruction: `You are an AI agent that provides final answers based on gathered information. Be clear and concise.`,
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error generating final answer:", error);
        return "Failed to generate a final answer.";
    }
};
