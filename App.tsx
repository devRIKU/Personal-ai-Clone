import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AppSettings, Message, ModelProvider, Persona } from './types';
import { INITIAL_GREETING, PERSONA_THEMES } from './constants';
import { SettingsPanel } from './components/SettingsPanel';
import { MessageBubble } from './components/MessageBubble';
import { sendMessageToAI } from './services/llmService';

export const App: React.FC = () => {
  // State
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem('sanniva_chat_history');
      return saved ? JSON.parse(saved) : [{
        id: 'init',
        role: 'assistant',
        content: INITIAL_GREETING,
        timestamp: Date.now()
      }];
    } catch (e) {
      console.error('Failed to load chat history:', e);
      return [{
        id: 'init',
        role: 'assistant',
        content: INITIAL_GREETING,
        timestamp: Date.now()
      }];
    }
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  // Settings State
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem('sanniva_app_settings');
      return saved ? JSON.parse(saved) : {
        persona: Persona.ROASTER,
        model: ModelProvider.GEMINI,
        creativity: 0.7,
        ttsEnabled: false,
        ttsEngine: 'Sanniva Clone (Beta)'
      };
    } catch (e) {
      console.error('Failed to load settings:', e);
      return {
        persona: Persona.ROASTER,
        model: ModelProvider.GEMINI,
        creativity: 0.7,
        ttsEnabled: false,
        ttsEngine: 'Sanniva Clone (Beta)'
      };
    }
  });

  // Derived Theme Colors
  const currentTheme = PERSONA_THEMES[settings.persona];

  // Refs for auto-scrolling
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('sanniva_chat_history', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('sanniva_app_settings', JSON.stringify(settings));
  }, [settings]);

  // TTS Logic
  const speakText = useCallback((text: string) => {
    if (!settings.ttsEnabled) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 1.2; 
    utterance.rate = 1.1; 
    const voices = window.speechSynthesis.getVoices();
    const femaleVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Zira') || v.name.includes('Google US English'));
    if (femaleVoice) utterance.voice = femaleVoice;
    const cleanText = text.replace(/\(".*?"\)/g, '').replace(/\*.*?\*/g, '').trim();
    utterance.text = cleanText;
    if (cleanText.length > 0) window.speechSynthesis.speak(utterance);
  }, [settings.ttsEnabled]);

  // Handlers
  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const aiResponseContent = await sendMessageToAI(
        userMsg.content,
        messages.map(m => ({ role: m.role, content: m.content })),
        settings
    );

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: aiResponseContent,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
    speakText(aiResponseContent);
  };

  const handleClearChat = () => {
      setMessages([{
        id: Date.now().toString(),
        role: 'assistant',
        content: INITIAL_GREETING,
        timestamp: Date.now()
      }]);
      setIsDrawerOpen(false); 
  };

  return (
    <div 
        className="flex h-screen w-full bg-background text-text overflow-hidden relative font-body transition-colors duration-500"
        style={{ '--primary': currentTheme.primary } as React.CSSProperties}
    >
      
      {/* Settings Drawer */}
      <SettingsPanel
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        settings={settings}
        updateSettings={(newSettings) => setSettings(prev => ({ ...prev, ...newSettings }))}
        onClearChat={handleClearChat}
        theme={currentTheme}
      />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col h-full w-full transition-all duration-300 ${isDrawerOpen ? 'md:ml-80' : ''}`}>
        
        {/* Modern Header - Playfair Display */}
        <header className="flex items-center justify-between px-6 py-5 bg-background/80 backdrop-blur-md border-b border-white/5 z-20 sticky top-0 transition-colors duration-500">
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => setIsDrawerOpen(!isDrawerOpen)} 
                    aria-label={isDrawerOpen ? "Close settings" : "Open settings"}
                    className="p-2 rounded-lg text-textMuted hover:text-white hover:bg-surfaceHighlight transition-all font-ui"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                    </svg>
                </button>
                <div className="flex flex-col">
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-none font-display flex items-baseline gap-2">
                        Chat With 
                        <a 
                            href="https://sanniva.netlify.app" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="italic hover:underline decoration-2 underline-offset-4 transition-all"
                            style={{ color: currentTheme.primary }}
                            title="Visit my Portfolio"
                        >
                            Sanniva
                        </a>
                    </h1>
                </div>
            </div>
            
            {/* Github/Fork Actions - Inter */}
            <div className="flex items-center gap-3 font-ui">
                 <a href="https://sanniva.netlify.app" target="_blank" rel="noopener noreferrer" className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border border-surfaceHighlight bg-surfaceHighlight/50 hover:bg-surfaceHighlight text-xs font-medium text-textMuted hover:text-white transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" />
                    </svg>
                    <span>Portfolio</span>
                 </a>
                 <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg transition-colors duration-500"
                    style={{ backgroundColor: currentTheme.primary, boxShadow: `0 10px 15px -3px ${currentTheme.primary}40` }}
                 >
                    AI
                 </div>
            </div>
        </header>

        {/* Chat List */}
        <div 
          className="flex-1 overflow-y-auto px-4 md:px-0 py-6 scroll-smooth custom-scrollbar"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
        >
            <div className="max-w-2xl mx-auto w-full">
                {messages.map((msg) => (
                    <MessageBubble key={msg.id} message={msg} themeColor={currentTheme.primary} />
                ))}
                
                {isLoading && (
                     <div className="flex w-full mb-6 justify-start animate-fade-in" role="status">
                        <div className="flex gap-3 items-end">
                             <img src="https://picsum.photos/seed/sanniva/200" alt="Sanniva" className="w-8 h-8 rounded-lg object-cover grayscale opacity-70" />
                             <div className="flex items-center gap-1.5 ml-2 p-3 bg-surfaceHighlight/20 rounded-2xl border border-white/5 backdrop-blur-sm">
                                <span className="sr-only">Sanniva is typing...</span>
                                <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: currentTheme.primary, animationDelay: '0ms' }}></div>
                                <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: currentTheme.primary, animationDelay: '150ms' }}></div>
                                <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: currentTheme.primary, animationDelay: '300ms' }}></div>
                             </div>
                        </div>
                     </div>
                )}
                <div ref={messagesEndRef} className="h-4" />
            </div>
        </div>

        {/* Floating Input Area - Inter UI */}
        <div className="p-4 md:p-6 bg-transparent z-20 font-ui">
             <div className="max-w-2xl mx-auto relative group">
                <form onSubmit={handleSendMessage} className="relative shadow-2xl shadow-black/50 rounded-2xl">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Say something interesting..."
                        disabled={isLoading}
                        aria-label="Chat message input"
                        className="w-full bg-surfaceHighlight/80 backdrop-blur-md text-white placeholder-textMuted rounded-2xl py-4 pl-6 pr-16 focus:outline-none focus:ring-1 focus:bg-surfaceHighlight border border-white/5 transition-all text-base font-medium"
                        style={{ '--tw-ring-color': currentTheme.primary } as React.CSSProperties}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        aria-label="Send message"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-xl text-white disabled:opacity-50 transition-all shadow-lg"
                        style={{ backgroundColor: currentTheme.primary, boxShadow: `0 4px 6px -1px ${currentTheme.primary}40` }}
                    >
                        {isLoading ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                                <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                            </svg>
                        )}
                    </button>
                </form>
             </div>
             {/* Simple footer branding */}
             <div className="text-center mt-3">
                 <p className="text-[10px] text-textMuted/40 font-mono">POWERED BY GEMINI & GROQ</p>
             </div>
        </div>

      </div>
    </div>
  );
};