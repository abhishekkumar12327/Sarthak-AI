import { useState, useCallback, useRef } from 'react';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import ChatArea, { type Message } from '../components/ChatArea';
import InputArea from '../components/InputArea';
import FloatingActionButton from '../components/FloatingActionButton';
import { sendQuery } from '../services/api';

import { DOCUMENT_TYPES } from '../utils/constants';
import { t } from '../utils/helpers';
import { useStore } from '../store/useStore';

/**
 * Complete User Flow:
 * Step 1: Sidebar — farmer ticks documents they own
 * Step 2: Input — farmer asks question (voice or text)
 * Step 3: Backend — /query processes via LangGraph pipeline
 * Step 4: Result — 3-section screen (eligible, missing docs, satisfied docs)
 * Step 5: Apply — farmer clicks Apply Online / Apply Offline
 */
export default function ChatPage() {
  const { language: lang, setLanguage: setLang, selectedDocs, toggleDoc: handleToggleDoc } = useStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);



  // Send question → backend pipeline → show results
  const handleSendMessage = useCallback(async (messageText: string) => {
    // Add user message to chat
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    // Auto-close sidebar on mobile when sending message
    setIsSidebarOpen(false);

    // Cancel previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      // Convert selected doc IDs to full names for the backend
      const selectedDocNames = DOCUMENT_TYPES.filter((doc) =>
        selectedDocs.includes(doc.id)
      ).map((doc) => t(doc.name, 'en'));

      const apiResponse = await sendQuery({
        message: messageText,
        language: lang,
        farmer_docs_available: selectedDocNames,
        signal: abortController.signal,
      });

      // Show result as bot message with 3-section layout
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: apiResponse.final_response,
        timestamp: new Date(),
        data: apiResponse,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error: any) {
       if (error.name === 'CanceledError' || error.message?.includes('canceled')) {
         // Request was canceled
         return;
       }
       console.error(error);
       const errorMsg: Message = {
         id: (Date.now() + 1).toString(),
         role: 'bot',
         content: lang === 'hi'
           ? 'कुछ गलत हो गया। कृपया दोबारा प्रयास करें।'
           : 'Something went wrong. Please try again.',
         timestamp: new Date(),
       };
       setMessages((prev) => [...prev, errorMsg]);
    } finally {
      if (abortControllerRef.current === abortController) {
        setIsLoading(false);
      }
    }
  }, [selectedDocs, lang]);

  return (
    <div className="h-screen flex bg-white font-noto overflow-hidden">
      <Sidebar
        selectedDocs={selectedDocs}
        onToggleDoc={handleToggleDoc}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        lang={lang}
      />
      
      <div className="flex-1 flex flex-col min-w-0 bg-white">
        <Header lang={lang} onLanguageChange={setLang} />
        
        <main className="flex-1 flex flex-col relative overflow-hidden">
          <ChatArea
            messages={messages}
            isLoading={isLoading}
            lang={lang}
            onSuggestionClick={handleSendMessage}
          />
          
          <div className="w-full max-w-4xl mx-auto px-3 sm:px-6 pb-4 sm:pb-8">
             <InputArea onSend={handleSendMessage} isLoading={isLoading} lang={lang} />
          </div>
        </main>
      </div>

      {/* Mobile: Floating button to open sidebar */}
      <div className="md:hidden">
        <FloatingActionButton onClick={() => setIsSidebarOpen(true)} />
      </div>
    </div>
  );
}
