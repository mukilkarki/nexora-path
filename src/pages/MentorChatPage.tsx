import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Globe, RotateCcw, Send, Sparkles, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { MentorChatMessage, MentorChatResponse } from '../types/nexora';

const STARTER_PROMPTS = [
  'Compare the best free vs paid courses for my target career and department.',
  'Suggest a realistic weekly study plan based on my current skill gaps and study hours.',
  'Recommend a practical portfolio project tailored to my engineering department.',
  'Walk me through deploying my student project with GitHub, Vercel, and Firebase.',
];

export function MentorChatPage() {
  const { profile, apiFetch } = useAuth();
  const [messages, setMessages] = useState<MentorChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speedMode, setSpeedMode] = useState<'balanced' | 'fast'>('balanced');
  const [useWebSearch, setUseWebSearch] = useState(true);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMessage: MentorChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setInput('');
    setSending(true);
    setError(null);

    try {
      const response = await apiFetch<MentorChatResponse>('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
          speedMode,
          useWebSearch,
        }),
      });

      const assistantMessage: MentorChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: response.reply,
        modelUsed: response.modelUsed,
        webSources: response.webSources,
        fallbackReason: response.fallbackReason,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Career Mentor.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-50">
            AI Career & Study Mentor
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Context-aware Gemini mentor grounded in your saved profile (
            {profile?.department || 'Engineering'} · {profile?.academicYear || '1st Year'} ·{' '}
            <span className="font-mono tabular-nums">{profile?.weeklyHours ?? 8}</span> hrs/wk),
            active skill gaps, and roadmap progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Speed mode segmented control */}
          <div
            role="group"
            aria-label="Response mode"
            className="flex items-center gap-1 p-1 rounded-lg bg-[#0D1322] border border-slate-800"
          >
            <button
              type="button"
              onClick={() => setSpeedMode('balanced')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                speedMode === 'balanced'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Balanced</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSpeedMode('fast');
                setUseWebSearch(false);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                speedMode === 'fast'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Fast</span>
            </button>
          </div>

          {/* Google Search Grounding toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !useWebSearch;
              setUseWebSearch(next);
              if (next) setSpeedMode('balanced');
            }}
            aria-pressed={useWebSearch}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
              useWebSearch
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                : 'border-slate-700 bg-[#0D1322] text-slate-400 hover:text-slate-100'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Google Search: {useWebSearch ? 'On' : 'Off'}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-300"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Conversation Container */}
      <section
        aria-label="Mentor conversation thread"
        className="rounded-xl border border-slate-800/90 bg-[#0D1322] flex flex-col min-h-[480px] max-h-[65vh]"
      >
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {messages.length === 0 ? (
            <div className="py-6 space-y-6">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-cyan-400">
                  Powered by Gemini · Optional Live Google Search Grounding
                </p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-50">
                  Ask anything about courses, projects, roadmaps, or engineering workflows
                </h3>
                <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
                  Every reply reads your live PostgreSQL profile, skill assessment gaps, and active
                  roadmap so you don&apos;t have to repeat your background. Turn on Google Search
                  above when you want up-to-date web links and current course recommendations.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="text-left p-4 rounded-lg border border-slate-800 bg-[#080D19] hover:border-blue-500/60 transition-colors text-xs text-slate-200 leading-relaxed"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[82%] rounded-xl px-4 py-3.5 border ${
                    msg.role === 'user'
                      ? 'bg-blue-600/20 border-blue-500/40 text-slate-100'
                      : 'bg-[#080D19] border-slate-800 text-slate-200'
                  }`}
                >
                  <p className="text-xs text-slate-400 mb-1.5">
                    {msg.role === 'user' ? (
                      <span className="text-blue-300 font-medium">You</span>
                    ) : (
                      <>
                        <span className="text-cyan-400 font-medium">Nexora Mentor</span>
                        {msg.modelUsed && (
                          <>
                            {' · '}
                            <span className="font-mono">{msg.modelUsed}</span>
                          </>
                        )}
                      </>
                    )}
                  </p>

                  <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                    {msg.text}
                  </div>

                  {msg.fallbackReason && (
                    <p className="mt-3 pt-2.5 border-t border-slate-800 text-xs text-amber-300">
                      Note: {msg.fallbackReason}
                    </p>
                  )}

                  {msg.webSources && msg.webSources.length > 0 && (
                    <div className="mt-3.5 pt-3 border-t border-slate-800 space-y-2">
                      <p className="text-xs font-medium text-cyan-400">
                        Google Search Sources ({msg.webSources.length})
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {msg.webSources.map((src) => (
                          <a
                            key={src.uri}
                            href={src.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-800 bg-[#0D1322] hover:border-blue-500/60 transition-colors text-xs text-slate-200"
                          >
                            <span className="truncate">{src.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-start">
              <div className="px-4 py-3 rounded-xl bg-[#080D19] border border-slate-800 text-xs text-slate-400">
                {useWebSearch
                  ? 'Searching the web with Google Search & drafting mentor response...'
                  : 'Thinking through your profile & roadmap...'}
              </div>
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            className="mx-5 mb-3 p-3 rounded-lg border border-rose-500/40 bg-rose-950/30 text-xs text-rose-200"
          >
            {error}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-slate-800/80 bg-[#090F1D] rounded-b-xl flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about free/paid courses, department projects, skill gaps, or deployment..."
            aria-label="Message AI Career Mentor"
            disabled={sending}
            className="flex-1 px-4 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? 'Sending...' : 'Send'}</span>
          </button>
        </form>
      </section>
    </div>
  );
}
