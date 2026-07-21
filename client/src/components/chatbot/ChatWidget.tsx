import React, { useState } from 'react';
import { BotMessageSquare, X } from 'lucide-react';

import ChatWindow from './ChatWindow';
import './chatbot.css';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Chat Window */}
      {isOpen && <ChatWindow />}

      {/* Floating Toggle Button */}
      <button
        className={`chat-toggle ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title={isOpen ? 'Close chat' : 'Chat with us'}
        id="chat-toggle-btn"
      >
        {!isOpen && <span className="pulse-ring"></span>}
        {isOpen ? <X size={28} /> : <BotMessageSquare />}
      </button>
    </>
  );
}
