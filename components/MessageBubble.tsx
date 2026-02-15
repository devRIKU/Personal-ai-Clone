import React from 'react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  themeColor?: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, themeColor = '#ef4444' }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-6 animate-slide-up ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[90%] md:max-w-[75%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
        
        {/* Avatar */}
        <div className="flex-shrink-0 mt-1">
          {isUser ? (
             // User Avatar (Dynamic Color Face Icon)
             <div 
                className="w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-colors duration-500"
                style={{ backgroundColor: themeColor, boxShadow: `0 4px 6px -1px ${themeColor}40` }}
             >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white">
                  <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clipRule="evenodd" />
                </svg>
             </div>
          ) : (
             // Bot Avatar
             <img 
                src="https://picsum.photos/seed/sanniva/200" 
                alt="Sanniva" 
                className="w-8 h-8 rounded-lg object-cover ring-2 ring-surfaceHighlight" 
             />
          )}
        </div>

        {/* Message Content */}
        <div
          className={`px-5 py-3 text-base md:text-lg leading-relaxed whitespace-pre-wrap shadow-sm font-body tracking-wide ${
            isUser
              ? 'bg-surfaceHighlight text-white rounded-2xl rounded-tr-none border border-white/5'
              : 'text-gray-100'
          }`}
        >
            {isUser ? (
                message.content
            ) : (
                <div className="flex flex-col">
                    <span className="font-light text-text">
                        {message.content}
                    </span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};
