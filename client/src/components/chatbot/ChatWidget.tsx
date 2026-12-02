import { lazy, Suspense, useRef, useState } from 'react';
import { X } from 'lucide-react';
import ErrorBoundary from '../common/ErrorBoundary';
import MarbleSprite from './MarbleSprite';
import './chatbot.css';

const ChatWindow = lazy(() => import('./ChatWindow'));
const chatPanelId = 'assetmagnets-chat';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeChat = () => {
    setIsOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  };

  return (
    <div
      className="chat-widget"
      onKeyDown={(event) => {
        if (isOpen && event.key === 'Escape') {
          event.stopPropagation();
          closeChat();
        }
      }}
    >
      {isOpen && (
        <ErrorBoundary fallback={<p id={chatPanelId} className="chat-window chat-window--status" role="alert">The AI assistant couldn’t load. Refresh the page to try again.</p>}>
          <Suspense fallback={<p id={chatPanelId} className="chat-window chat-window--status" role="status">Opening AI assistant…</p>}>
            <ChatWindow id={chatPanelId} onClose={closeChat} />
          </Suspense>
        </ErrorBoundary>
      )}

      <button
        type="button"
        id="chat-toggle-btn"
        ref={toggleRef}
        className="chat-toggle font-heading"
        onClick={isOpen ? closeChat : () => setIsOpen(true)}
        aria-label={isOpen ? 'Close AI assistant' : undefined}
        aria-controls={isOpen ? chatPanelId : undefined}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X size={24} aria-hidden="true" />
        ) : (
          <>
            <span className="chat-toggle-avatar">
              <MarbleSprite scale={80} animated={false} />
            </span>
            <span>Ask <span className="chat-toggle-brand">AssetMagnets </span>AI</span>
          </>
        )}
      </button>
    </div>
  );
}
