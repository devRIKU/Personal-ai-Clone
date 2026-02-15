import { GoogleGenAI } from "@google/genai";
import { AppSettings, ModelProvider, Persona } from "../types";
import { BASE_SYSTEM_PROMPT, PERSONA_PROMPTS } from "../constants";

// Initialize Gemini Client
const geminiClient = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Constants for Groq
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.1-70b-versatile";

// Gemini Fallback Chain
const GEMINI_MODELS_FALLBACK = [
  'gemini-3-flash-preview',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite'
];

/**
 * Construct the full system instruction based on persona.
 */
const getSystemInstruction = (persona: Persona): string => {
  return `${BASE_SYSTEM_PROMPT}\n\n${PERSONA_PROMPTS[persona]}`;
};

/**
 * Generate response using Gemini with Fallback Strategy
 * Tries: Gemini 3 Flash -> Gemini 2.5 Flash -> Gemini 2.5 Flash-Lite
 */
const generateGeminiResponse = async (
  prompt: string,
  history: { role: string; content: string }[],
  settings: AppSettings
): Promise<string> => {
  const fullSystemInstruction = getSystemInstruction(settings.persona);
  
  // Create history for chat. Note: Gemini uses 'user' and 'model' roles.
  // We filter the history to last 10 messages to keep context window clean/efficient
  const historyForGemini = history.slice(-10).map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  let lastError: any = null;

  for (const model of GEMINI_MODELS_FALLBACK) {
    try {
      // console.log(`Attempting generation with model: ${model}`);
      const chat = geminiClient.chats.create({
        model: model,
        config: {
          systemInstruction: fullSystemInstruction,
          temperature: settings.creativity,
        },
        history: historyForGemini
      });

      const result = await chat.sendMessage({ message: prompt });
      
      if (result.text) {
        return result.text;
      }
    } catch (error) {
      console.warn(`Gemini model ${model} failed (likely quota or error):`, error);
      lastError = error;
      // Loop continues to next model in the fallback chain
    }
  }

  console.error("All Gemini fallback models failed.", lastError);
  return "(*sighs*) My brain (Gemini) is glitching across all servers. Try again later.";
};

/**
 * Generate response using Groq (Llama 3.1)
 */
const generateGroqResponse = async (
  prompt: string,
  history: { role: string; content: string }[],
  settings: AppSettings
): Promise<string> => {
  const apiKey = process.env.GROQ_API_KEY; 
  
  if (!apiKey) {
    return "(*facepalms*) You forgot to give me the Grow (Groq) API key in the environment variables. Switching to backup protocols...";
  }

  try {
    const fullSystemInstruction = getSystemInstruction(settings.persona);
    
    const messages = [
        { role: "system", content: fullSystemInstruction },
        ...history.slice(-10),
        { role: "user", content: prompt }
    ];

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        messages: messages,
        model: GROQ_MODEL,
        temperature: settings.creativity,
        max_tokens: 1024,
      })
    });

    if (!response.ok) {
        throw new Error(`Groq API Error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || "(*blank stare*) No data.";

  } catch (error) {
    console.error("Groq Error:", error);
    return "(*types furiously*) The Llama is refusing to cooperate. Something went wrong with the Groq API.";
  }
};

/**
 * Main handler to route requests
 */
export const sendMessageToAI = async (
  content: string,
  history: { role: 'user' | 'assistant'; content: string }[],
  settings: AppSettings
): Promise<string> => {
  if (settings.model === ModelProvider.GEMINI) {
    return generateGeminiResponse(content, history, settings);
  } else {
    return generateGroqResponse(content, history, settings);
  }
};