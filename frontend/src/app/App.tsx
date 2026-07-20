import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ChatPage from './pages/ChatPage';

/**
 * Flow:
 *   - AI Chat: Main interface where farmer asks questions
 *   - Documents: Farmer can browse and learn how to get any document (online/offline steps)
 *   - NO Schemes page: Farmer doesn't know which schemes exist — the AI tells them
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* AI Chat — main interface */}
        <Route path="/" element={<ChatPage />} />
        <Route path="/app/chat" element={<ChatPage />} />


        {/* All other routes redirect to chat */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;