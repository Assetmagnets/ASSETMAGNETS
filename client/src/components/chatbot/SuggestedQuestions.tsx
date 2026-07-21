import React from 'react';

const ALL_SUGGESTIONS = [
  'What services do you provide?',
  'Tell me about your AI solutions',
  'What courses do you offer?',
  'How can I contact you?',
  'Where are you located?',
  'Tell me about the company',
  'Any career openings?',
  'What makes ASSETMAGNETS unique?',
  'Do you offer web design services?',
  'What is your social media marketing service?',
];

interface SuggestedQuestionsProps {
  onSelect: (question: string) => void;
  usedQuestions?: string[];
}

export default function SuggestedQuestions({ onSelect, usedQuestions = [] }: SuggestedQuestionsProps) {
  // Filter out already-asked questions
  const available = ALL_SUGGESTIONS.filter(q => !usedQuestions.includes(q));

  // Show max 4 at a time
  const visible = available.slice(0, 4);

  if (visible.length === 0) return null;

  return (
    <div className="suggestions">
      <p className="suggestions-label">💡 Try asking:</p>
      <div className="suggestions-chips">
        {visible.map((q) => (
          <button
            key={q}
            className="suggestion-chip"
            onClick={() => onSelect(q)}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
