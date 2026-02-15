import React from 'react';
import { AppSettings, ModelProvider, Persona } from '../types';
import { PERSONA_THEMES } from '../constants';

interface SettingsPanelProps {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  isOpen: boolean;
  onClose: () => void;
  onClearChat: () => void;
  theme: { primary: string, secondary: string, accent: string, icon: string };
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  updateSettings,
  isOpen,
  onClose,
  onClearChat,
  theme
}) => {
  return (
    <>
        {/* Backdrop */}
        <div 
            className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            onClick={onClose}
        />
        
        {/* Panel */}
        <div
            className={`fixed inset-y-0 left-0 w-80 md:w-96 bg-surface border-r border-surfaceHighlight transform transition-transform duration-300 cubic-bezier(0.16, 1, 0.3, 1) z-50 font-ui ${
                isOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
        >
        <div className="p-6 h-full flex flex-col overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2 font-display">
                    <span className="w-1.5 h-6 rounded-full transition-colors duration-500" style={{ backgroundColor: theme.primary }}></span>
                    Control Center
                </h2>
                <button onClick={onClose} className="text-textMuted hover:text-white transition-colors md:hidden">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            {/* Intro Box */}
            <div className="bg-surfaceHighlight/50 p-4 rounded-xl border border-white/5 mb-8 font-ui relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full transition-colors duration-500" style={{ backgroundColor: theme.primary }}></div>
                <p className="text-textMuted text-sm leading-relaxed pl-2">
                    I am <span className="text-white font-medium">Sanniva's Digital Twin</span>. Select a persona below to change my vibe.
                </p>
            </div>

            {/* Persona Picker - Grid Layout */}
            <div className="mb-8">
                <label className="block text-textMuted text-xs font-bold uppercase tracking-wider mb-4">Select Persona</label>
                <div className="grid grid-cols-2 gap-3">
                    {Object.values(Persona).map((p) => {
                         const isActive = settings.persona === p;
                         const pTheme = PERSONA_THEMES[p];
                         return (
                            <button
                                key={p}
                                onClick={() => updateSettings({ persona: p })}
                                className={`relative p-3 rounded-xl border transition-all duration-300 flex flex-col items-center justify-center gap-2 h-24 ${
                                    isActive 
                                    ? `bg-surfaceHighlight border-transparent shadow-lg` 
                                    : 'bg-transparent border-surfaceHighlight hover:border-white/20 hover:bg-white/5'
                                }`}
                                style={isActive ? { borderColor: pTheme.primary, boxShadow: `0 0 20px -5px ${pTheme.primary}40` } : {}}
                            >
                                <span className="text-2xl filter drop-shadow-md">{pTheme.icon}</span>
                                <span className={`text-xs font-medium ${isActive ? 'text-white' : 'text-textMuted'}`}>{p}</span>
                                {isActive && (
                                    <div className="absolute inset-0 rounded-xl opacity-10" style={{ backgroundColor: pTheme.primary }}></div>
                                )}
                            </button>
                         );
                    })}
                </div>
            </div>

            {/* Thinker Picker - Toggle Style */}
            <div className="mb-8">
                <label className="block text-textMuted text-xs font-bold uppercase tracking-wider mb-4">Thinker Picker (Model)</label>
                <div className="flex bg-black/30 p-1 rounded-xl border border-surfaceHighlight">
                    {Object.values(ModelProvider).map((m) => {
                         const isActive = settings.model === m;
                         const isGemini = m === ModelProvider.GEMINI;
                         return (
                            <button
                                key={m}
                                onClick={() => updateSettings({ model: m })}
                                className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                                    isActive ? 'text-white shadow-md' : 'text-textMuted hover:text-white'
                                }`}
                                style={isActive ? { backgroundColor: theme.primary } : {}}
                            >
                                {isGemini ? (
                                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 24c0-6.627-5.373-12-12-12 6.627 0 12-5.373 12-12 0 6.627 5.373 12 12 12-6.627 0-12 5.373-12 12z"/></svg>
                                ) : (
                                    <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                                )}
                                {isGemini ? 'Gemini 3' : 'Llama 3.1'}
                            </button>
                         );
                    })}
                </div>
            </div>

            {/* Cool Slider for Creativity */}
            <div className="mb-8">
                <div className="flex justify-between items-end mb-3">
                    <label className="block text-textMuted text-xs font-bold uppercase tracking-wider">Creativity Level</label>
                    <span className="font-mono text-xs font-bold" style={{ color: theme.primary }}>{settings.creativity * 100}%</span>
                </div>
                <div className="relative w-full h-6 flex items-center">
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={settings.creativity}
                        onChange={(e) => updateSettings({ creativity: parseFloat(e.target.value) })}
                        className="absolute w-full h-1.5 rounded-lg appearance-none cursor-pointer z-20 opacity-0"
                    />
                    {/* Custom Track */}
                    <div className="w-full h-1.5 bg-surfaceHighlight rounded-lg overflow-hidden relative z-10">
                        <div 
                            className="h-full transition-all duration-300"
                            style={{ width: `${settings.creativity * 100}%`, backgroundColor: theme.primary }}
                        ></div>
                    </div>
                    {/* Custom Thumb (Visual Only - follows logic via CSS left %) */}
                    <div 
                        className="absolute h-4 w-4 rounded-full bg-white shadow-lg z-10 pointer-events-none transition-all duration-300 border-2"
                        style={{ left: `calc(${settings.creativity * 100}% - 8px)`, borderColor: theme.primary }}
                    ></div>
                </div>
            </div>

            {/* Clear Chat Button */}
            <button
                onClick={onClearChat}
                className="w-full border text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 mb-8 transition-all duration-200 group font-ui text-sm hover:bg-white/5"
                style={{ borderColor: `${theme.primary}40`, color: theme.primary }}
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 group-hover:rotate-90 transition-transform">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear Conversation
            </button>

            {/* TTS Section */}
            <div className="mt-auto border-t border-surfaceHighlight pt-6 font-ui">
                <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-medium text-white">Voice Response</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={settings.ttsEnabled} onChange={(e) => updateSettings({ ttsEnabled: e.target.checked })} className="sr-only peer" />
                        <div className="w-11 h-6 bg-surfaceHighlight peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all" style={{ backgroundColor: settings.ttsEnabled ? theme.primary : undefined }}></div>
                    </label>
                </div>
                
                {settings.ttsEnabled && (
                    <div className="mb-2 animate-fade-in">
                        <select
                            className="w-full bg-black/20 text-white border border-surfaceHighlight rounded p-2 text-xs focus:outline-none focus:border-opacity-100 transition-colors"
                            value={settings.ttsEngine}
                            onChange={(e) => updateSettings({ ttsEngine: e.target.value })}
                            style={{ borderColor: `${theme.primary}50` }}
                        >
                            <option value="Sanniva Clone (Beta)">Sanniva Clone (Beta)</option>
                            <option value="Browser Default">System Default</option>
                        </select>
                         <p className="text-[10px] text-textMuted mt-2">
                            *Uses simulated pitch adjustments.
                        </p>
                    </div>
                )}
            </div>

        </div>
        </div>
    </>
  );
};
