import React, { useState, useRef, useEffect, useCallback } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import SuggestedQuestions from './SuggestedQuestions';
import { Bot, Download, Volume2, VolumeX, Square, Settings2 } from 'lucide-react';

interface Message {
  role: 'assistant' | 'user';
  content: string;
}

const WELCOME_MESSAGE: Message = {
  role: 'assistant',
  content: "Hi there! 👋 I'm the **ASSETMAGNETS AI Assistant**. I can help you with:\n\n- 🚀 **Our Services** — AI, Web Design, Marketing & more\n- 📚 **Training Courses** — Enroll in professional programs\n- 💼 **Career Openings** — Join our growing team\n- 📞 **Contact Info** — Reach us anytime\n\nWhat would you like to know?",
};

// ============================================
// Text-to-Speech (TTS) Helper
// Uses the free Web Speech API (built into all modern browsers)
// ============================================

/**
 * Strip markdown/HTML formatting from text so the speech sounds natural.
 * Removes **, *, `, bullet markers, and HTML tags.
 */
function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')   // Remove **bold**
    .replace(/\*(.+?)\*/g, '$1')       // Remove *italic*
    .replace(/`(.+?)`/g, '$1')         // Remove `code`
    .replace(/<[^>]*>/g, '')           // Remove HTML tags
    .replace(/^[-•]\s/gm, '')          // Remove bullet markers
    .replace(/#{1,6}\s/g, '')          // Remove markdown headings
    .replace(/\n{2,}/g, '. ')          // Convert double newlines to pauses
    .replace(/\n/g, '. ')              // Convert single newlines to pauses
    .replace(/\s{2,}/g, ' ')           // Collapse multiple spaces
    .trim();
}

/**
 * Robust JSON streaming answer extractor.
 * Handles partial JSON being built up token-by-token from the LLM stream.
 * Extracts the "answer" field content even while JSON is still incomplete.
 */
function extractAnswerFromStream(fullJsonBuffer: string): string {
  // Find the start of the "answer" value
  const answerKeyIdx = fullJsonBuffer.indexOf('"answer"');
  if (answerKeyIdx === -1) return '';

  // Find the colon after "answer"
  const colonIdx = fullJsonBuffer.indexOf(':', answerKeyIdx + 8);
  if (colonIdx === -1) return '';

  // Find the opening quote of the value
  const openQuoteIdx = fullJsonBuffer.indexOf('"', colonIdx + 1);
  if (openQuoteIdx === -1) return '';

  // Extract everything after the opening quote
  const contentStart = openQuoteIdx + 1;
  const rawContent = fullJsonBuffer.substring(contentStart);

  // Find the closing quote of the answer value
  // Must handle escaped quotes (\") properly
  let closingQuoteIdx = -1;
  let i = 0;
  while (i < rawContent.length) {
    if (rawContent[i] === '\\') {
      // Skip escaped character (e.g., \", \\, \n)
      i += 2;
      continue;
    }
    if (rawContent[i] === '"') {
      closingQuoteIdx = i;
      break;
    }
    i++;
  }

  // Get the content — either up to closing quote or everything we have so far
  const extractedRaw = closingQuoteIdx !== -1
    ? rawContent.substring(0, closingQuoteIdx)
    : rawContent;

  // Unescape JSON string escapes
  return extractedRaw
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '')
    .replace(/\\t/g, '  ')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\');
}

export default function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [usedQuestions, setUsedQuestions] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ============================================
  // TTS State
  // ============================================
  const [ttsEnabled, setTtsEnabled] = useState(true);       // Voice on/off master toggle
  const [isSpeaking, setIsSpeaking] = useState(false);       // Currently speaking?
  const [showTtsSettings, setShowTtsSettings] = useState(false); // Settings panel visibility
  const [speechRate, setSpeechRate] = useState(1.0);         // Speed: 0.5 to 2.0
  const [speechPitch, setSpeechPitch] = useState(1.0);       // Pitch: 0.5 to 2.0

  // Track the last spoken message index to avoid re-speaking old messages
  const lastSpokenIndexRef = useRef<number>(0);

  // ============================================
  // TTS Core Functions
  // ============================================

  /**
   * Speak a given text string using the Web Speech API.
   * Automatically picks the best English voice available.
   */
  const speakText = useCallback((text: string) => {
    // Guard: check if speech synthesis is supported
    if (!('speechSynthesis' in window)) {
      console.warn('Web Speech API is not supported in this browser.');
      return;
    }

    // Guard: don't speak if TTS is turned off
    if (!ttsEnabled) return;

    // Stop any ongoing speech before starting new one
    window.speechSynthesis.cancel();

    // Clean the text so it sounds natural (no markdown artifacts)
    const cleanedText = cleanTextForSpeech(text);
    if (!cleanedText) return;

    // Create the speech utterance
    const utterance = new SpeechSynthesisUtterance(cleanedText);

    // Apply user's speed and pitch preferences
    utterance.rate = speechRate;     // 0.5 (slow) to 2.0 (fast)
    utterance.pitch = speechPitch;   // 0.5 (deep) to 2.0 (high)
    utterance.volume = 1.0;          // Full volume

    // Pick the best available English voice
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (v) => v.lang.startsWith('en') && v.name.includes('Google')
    ) || voices.find(
      (v) => v.lang.startsWith('en') && v.localService
    ) || voices.find(
      (v) => v.lang.startsWith('en')
    );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    // Track speaking state
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    // Start speaking
    window.speechSynthesis.speak(utterance);
  }, [ttsEnabled, speechRate, speechPitch]);

  /**
   * Stop any ongoing speech immediately.
   */
  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  /**
   * Toggle TTS on/off. If turning off, also stop any current speech.
   */
  const toggleTts = useCallback(() => {
    setTtsEnabled((prev) => {
      if (prev) {
        // Turning OFF — stop any current speech
        stopSpeaking();
      }
      return !prev;
    });
  }, [stopSpeaking]);

  // Load voices when the component mounts (some browsers load them async)
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // Force voice list to load
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }

    // Cleanup: stop speech when component unmounts
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // ============================================
  // Auto-speak bot responses when streaming finishes
  // ============================================
  useEffect(() => {
    // Only trigger after streaming has finished (isStreaming went from true to false)
    if (isStreaming || isLoading) return;

    const lastMessage = messages[messages.length - 1];
    const lastIndex = messages.length - 1;

    // Speak the latest bot message if:
    // 1. TTS is enabled
    // 2. It's a bot message
    // 3. It has content
    // 4. We haven't spoken this message index yet
    if (
      ttsEnabled &&
      lastMessage?.role === 'assistant' &&
      lastMessage.content &&
      lastIndex > lastSpokenIndexRef.current
    ) {
      lastSpokenIndexRef.current = lastIndex;
      speakText(lastMessage.content);
    }
  }, [messages, isStreaming, isLoading, ttsEnabled, speakText]);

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

    // Stop any ongoing speech when user sends a new message
    stopSpeaking();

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
      let fullRawJsonBuffer = '';

      if (reader) {
        // Add empty bot message that we'll fill token by token
        setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);
        setIsStreaming(true);

        let sseBuffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          sseBuffer += decoder.decode(value, { stream: true });
          const lines = sseBuffer.split('\n');
          sseBuffer = lines.pop() || ''; // Keep incomplete line in buffer

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;

            try {
              const data = JSON.parse(line.slice(6));

              if (data.error) {
                throw new Error(data.error);
              }

              if (data.done) {
                if (data.metadata?.needsHumanHandoff) {
                  console.log("Human handoff requested based on topics:", data.metadata.topics);
                }
                continue;
              }

              if (data.rawJsonToken) {
                fullRawJsonBuffer += data.rawJsonToken;
                
                // Use the robust extractor instead of fragile regex
                const extracted = extractAnswerFromStream(fullRawJsonBuffer);
                if (extracted) {
                  botReply = extracted;
                  setMessages((prev) => {
                    const updated = [...prev];
                    updated[updated.length - 1] = {
                      role: 'assistant',
                      content: botReply,
                    };
                    return updated;
                  });
                }
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && parseErr.message !== 'Unexpected end of JSON input') {
                // Don't spam console with expected stream parse errors
                if (!parseErr.message.includes('Unexpected')) {
                  console.warn('Stream parse error:', parseErr.message);
                }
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
            {isSpeaking ? '🔊 Speaking...' : isStreaming ? 'Responding...' : isLoading ? 'Thinking...' : 'Online'}
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="chat-header-actions">
          {/* Stop Speaking Button — only visible when speaking */}
          {isSpeaking && (
            <button
              className="chat-header-btn tts-stop-btn"
              onClick={stopSpeaking}
              title="Stop speaking"
            >
              <Square size={14} />
            </button>
          )}

          {/* Voice On/Off Toggle */}
          <button
            className={`chat-header-btn tts-toggle-btn ${ttsEnabled ? 'active' : ''}`}
            onClick={toggleTts}
            title={ttsEnabled ? 'Turn voice off' : 'Turn voice on'}
          >
            {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          {/* TTS Settings Toggle */}
          <button
            className="chat-header-btn"
            onClick={() => setShowTtsSettings(!showTtsSettings)}
            title="Voice settings"
          >
            <Settings2 size={16} />
          </button>

          {/* Export Chat */}
          <button
            className="chat-header-btn"
            onClick={exportChat}
            title="Export chat history"
          >
            <Download size={16} />
          </button>
        </div>
      </div>

      {/* TTS Settings Panel — slides down when open */}
      {showTtsSettings && (
        <div className="tts-settings-panel">
          <div className="tts-setting-row">
            <label>Speed</label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={speechRate}
              onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
            />
            <span className="tts-setting-value">{speechRate.toFixed(1)}x</span>
          </div>
          <div className="tts-setting-row">
            <label>Pitch</label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={speechPitch}
              onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
            />
            <span className="tts-setting-value">{speechPitch.toFixed(1)}</span>
          </div>
        </div>
      )}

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
