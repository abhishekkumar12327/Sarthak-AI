import { memo, useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import LoadingBubble from './LoadingBubble';
import WelcomeHero from './WelcomeHero';
import type { Language } from '../utils/helpers';
import type { QueryResponse } from '../services/api';

export interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
  data?: QueryResponse;
}

interface ChatAreaProps {
  messages: Message[];
  isLoading: boolean;
  lang: Language;
  onSuggestionClick: (question: string) => void;
}

/**
 * Main chat area displaying messages or welcome screen
 */
function ChatArea({ messages, isLoading, lang, onSuggestionClick }: ChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const isEmpty = messages.length === 0;

  return (
    <div className={`flex-1 overflow-y-auto px-3 sm:px-6 ${isEmpty ? 'flex flex-col' : 'py-4 sm:py-8'}`}>
      <div className={`max-w-4xl mx-auto ${isEmpty ? 'flex flex-col flex-1 h-full' : ''}`}>
        {isEmpty ? (
          <WelcomeHero lang={lang} onSuggestionClick={onSuggestionClick} />
        ) : (
          <>
            {messages.map((message) => (
              <div key={message.id}>
                <MessageBubble
                  role={message.role}
                  content={message.content}
                  timestamp={message.timestamp}
                  data={message.data}
                  lang={lang}
                />
              </div>
            ))}

            {isLoading && <LoadingBubble lang={lang} />}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>
    </div>
  );
}

export default memo(ChatArea);
