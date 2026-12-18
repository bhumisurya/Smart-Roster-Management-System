import React, { useState } from 'react';
import type { AppState } from '../types/roster';
import { answerRosterQuestion, type AIResponse } from '../engine/aiAssistant';
import { Bot, Send, Sparkles } from 'lucide-react';

interface AIAssistantPanelProps {
  state: AppState;
}

const SUGGESTED_PROMPTS = [
  'Explain the current month coverage gaps',
  'Which pod has the most conflicts?',
  'Who can replace Priya Nair?',
  'Why is Aether Skincare understaffed?',
  'Summarize the current roster',
];

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({ state }) => {
  const [query, setQuery] = useState('');
  const [history, setHistory] = useState<{ question: string; response: AIResponse }[]>([
    {
      question: 'Summarize the current roster',
      response: answerRosterQuestion('Summarize the current roster', state),
    },
  ]);

  const handleAsk = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const response = answerRosterQuestion(trimmed, state);
    setHistory((prev) => [...prev, { question: trimmed, response }]);
    setQuery('');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">AI Roster Assistant</h2>
            <p className="text-xs text-slate-500">
              Grounded in live roster, conflict, and assignment data — zero hallucinated schedules.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5" /> Deterministic Grounded AI
        </span>
      </div>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => handleAsk(prompt)}
            className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation History */}
      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
        {history.map((item, idx) => (
          <div key={idx} className="space-y-2">
            <div className="flex justify-end">
              <div className="bg-slate-900 text-white text-xs px-3.5 py-2 rounded-xl max-w-lg">
                {item.question}
              </div>
            </div>
            <div className="flex justify-start">
              <div className="bg-slate-50 border border-slate-200 text-slate-800 text-xs px-4 py-3 rounded-xl max-w-2xl space-y-2">
                <p className="font-medium text-slate-900 leading-relaxed">{item.response.answer}</p>
                {item.response.highlights && item.response.highlights.length > 0 && (
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {item.response.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk(query);
        }}
        className="flex gap-2 pt-2 border-t border-slate-100"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask about coverage gaps, backup candidates, or pod conflicts..."
          className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800"
        >
          <Send className="w-4 h-4" /> Ask
        </button>
      </form>
    </div>
  );
};
