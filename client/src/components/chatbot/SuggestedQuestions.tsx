import React from 'react';

const ALL_SUGGESTIONS = [
  'What services do you provide?',
  'How can I contact you?',
  'Any career openings?',
  'What courses do you offer?',
  'Tell me about the company',
  'What products do you have?',
  'Where are you located?',
  'What technologies do you use?',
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
