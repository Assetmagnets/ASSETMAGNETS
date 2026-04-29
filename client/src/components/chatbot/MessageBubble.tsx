import React from 'react';
import { renderMarkdown } from './utils/markdown';
import { Bot, User } from 'lucide-react';

interface MessageBubbleProps {
  role: 'assistant' | 'user';
  content: string;
}

export default function MessageBubble({ role, content }: MessageBubbleProps) {
  const isUser = role === 'user';

  return (
    <div className={`message ${isUser ? 'user' : 'bot'}`}>
      <div className="message-avatar">
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>
      {isUser ? (
        <div className="message-bubble">{content}</div>
      ) : (
        <div
          className="message-bubble markdown-content"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
        />
      )}
    </div>
  );
}
