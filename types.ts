export enum Persona {
  ROASTER = 'Roaster',
  ACADEMIC = 'Academic',
  STRATEGIC = 'Strategic',
  DEBATER = 'Debater',
}

export enum ModelProvider {
  GEMINI = 'Gemini 3 Flash',
  GROQ = 'Llama 3.1 (Groq)',
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AppSettings {
  persona: Persona;
  model: ModelProvider;
  creativity: number; // 0.0 to 1.0
  ttsEnabled: boolean;
  ttsEngine: string;
}
