import React, { useState, useRef, useEffect, useCallback } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import SuggestedQuestions from './SuggestedQuestions';
import { Bot, Download } from 'lucide-react';

interface Message {
  role: 'assistant' | 'user';
  content: string;
}

const WELCOME_MESSAGE: Message = {
  role: 'assistant',
  content: "Hi there! 👋 I'm the AI assistant for ASSETMAGNETS. Ask me anything about our services, courses, careers, or company!",
};

export default function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [usedQuestions, setUsedQuestions] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Auto-focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Export chat as text file
  const exportChat = useCallback(() => {
    const text = messages
      .map((m) => `${m.role === 'user' ? 'You' : 'Bot'}: ${m.content}`)
      .join('\n---\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-export-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [messages]);

  // Send message with STREAMING response
  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    // Add user message
    const userMsg: Message = { role: 'user', content: trimmed };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);
    setIsStreaming(false);

    try {
      // Build history (skip welcome message)
      const history = updatedMessages
        .filter((m) => m !== WELCOME_MESSAGE)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, history }),
      });

      // Handle non-200 responses
      if (!res.ok) {
        let errorMsg = 'Something went wrong';
        try {
          const errData = await res.json();
          errorMsg = errData.error || errorMsg;
        } catch (e) { }
        throw new Error(errorMsg);
      }

      // Read the SSE stream
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let botReply = '';

      if (reader) {
        // Add empty bot message that we'll fill token by token
        setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);
        setIsStreaming(true);

        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete line in buffer

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;

            try {
              const data = JSON.parse(line.slice(6));

              if (data.error) {
                throw new Error(data.error);
              }

              if (data.done) continue;

              if (data.token) {
                botReply += data.token;
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    role: 'assistant',
                    content: botReply,
                  };
                  return updated;
                });
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
                console.warn('Stream parse error:', parseErr);
              }
            }
          }
        }
      }

      // Handle case where no content was received
      if (!botReply) {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: 'assistant',
            content: "I couldn't generate a response. Please try asking again!",
          };
          return updated;
        });
      }

    } catch (err) {
      // Remove empty bot message if it exists, add error message
      setMessages((prev) => {
        const filtered = prev.filter((m) => m.content !== '');
        return [
          ...filtered,
          { role: 'assistant', content: `⚠️ ${err instanceof Error ? err.message : 'Unknown error'}` },
        ];
      });
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleSuggestionClick = (question: string) => {
    setUsedQuestions((prev) => [...prev, question]);
    sendMessage(question);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="chat-window">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-avatar">
          <Bot size={24} color="white" />
        </div>
        <div className="chat-header-info">
          <h3>AI Assistant</h3>
          <div className="chat-header-status">
            <span className={`status-dot ${isStreaming ? 'streaming' : ''}`}></span>
            {isStreaming ? 'Responding...' : isLoading ? 'Thinking...' : 'Online'}
          </div>
        </div>
        <button
          className="chat-export-btn"
          onClick={exportChat}
          title="Export chat history"
        >
          <Download size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <MessageBubble key={i} role={msg.role} content={msg.content} />
        ))}

        {/* Suggested Questions — visible when not loading */}
        {!isLoading && (
          <SuggestedQuestions onSelect={handleSuggestionClick} usedQuestions={usedQuestions} />
        )}

        {/* Typing indicator — only before streaming starts */}
        {isLoading && !isStreaming && (
          <TypingIndicator />
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <form className="chat-input-form" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            className="chat-input"
            type="text"
            placeholder="Ask me anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            autoComplete="off"
          />
          <button
            className="chat-send-btn"
            type="submit"
            disabled={isLoading || !input.trim()}
            title="Send message"
          >
            ➤
          </button>
        </form>
      </div>
    </div>
  );
}
