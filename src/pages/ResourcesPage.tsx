import React, { useEffect, useState } from 'react';
import { Database, ExternalLink, Globe, Search, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type {
  CuratedResourceItem,
  LiveCourseSearchResult,
  RagQueryResult,
} from '../types/nexora';

const DIFFICULTIES = ['all', 'beginner', 'intermediate', 'advanced'] as const;
const RESOURCE_TYPES = ['all', 'documentation', 'tutorial', 'course', 'practice', 'video'] as const;
const PRICING_TIERS = [
  { value: 'all', label: 'All Pricing' },
  { value: 'free', label: 'Free (Most)' },
  { value: 'freemium', label: 'Free to Audit' },
  { value: 'paid', label: 'Paid Courses' },
] as const;

export function ResourcesPage() {
  const { profile, apiFetch } = useAuth();

  const [resources, setResources] = useState<CuratedResourceItem[]>([]);
  const [pricingCounts, setPricingCounts] = useState({ free: 0, freemium: 0, paid: 0 });
  const [indexStats, setIndexStats] = useState<{ totalChunks: number; embeddedChunks: number }>({
    totalChunks: 0,
    embeddedChunks: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [difficulty, setDifficulty] = useState<string>('all');
  const [resourceType, setResourceType] = useState<string>('all');
  const [pricingTier, setPricingTier] = useState<string>('all');
  const [careerOnly, setCareerOnly] = useState(true);

  // Assistant Tab: Curated RAG vs Google Search Grounding
  const [assistantTab, setAssistantTab] = useState<'rag' | 'web'>('rag');

  // RAG Q&A State
  const [ragQuery, setRagQuery] = useState('');
  const [ragLoading, setRagLoading] = useState(false);
  const [ragResult, setRagResult] = useState<RagQueryResult | null>(null);
  const [ragError, setRagError] = useState<string | null>(null);
  const [ingesting, setIngesting] = useState(false);
  const [ingestMessage, setIngestMessage] = useState<string | null>(null);

  // Google Search Grounded Course Finder State
  const [webQuery, setWebQuery] = useState('');
  const [webPricingPref, setWebPricingPref] = useState<'all' | 'free' | 'paid'>('all');
  const [webLoading, setWebLoading] = useState(false);
  const [webResult, setWebResult] = useState<LiveCourseSearchResult | null>(null);
  const [webError, setWebError] = useState<string | null>(null);

  const fetchResources = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (difficulty !== 'all') params.set('difficulty', difficulty);
      if (resourceType !== 'all') params.set('resourceType', resourceType);
      if (pricingTier !== 'all') params.set('pricingTier', pricingTier);
      if (searchTerm.trim()) params.set('search', searchTerm.trim());
      if (careerOnly) params.set('careerOnly', 'true');

      const data = await apiFetch<{
        resources: CuratedResourceItem[];
        pricingCounts?: { free: number; freemium: number; paid: number };
        ragIndexStats: { totalChunks: number; embeddedChunks: number };
      }>(`/api/resources?${params.toString()}`);

      setResources(data.resources || []);
      if (data.pricingCounts) setPricingCounts(data.pricingCounts);
      setIndexStats(data.ragIndexStats || { totalChunks: 0, embeddedChunks: 0 });
    } catch {
      // Handled by empty list state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchResources();
    }, 150);
    return () => clearTimeout(timer);
  }, [difficulty, resourceType, pricingTier, careerOnly, searchTerm]);

  const handleRagSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ragQuery.trim().length < 2) return;

    setRagLoading(true);
    setRagError(null);
    try {
      const res = await apiFetch<RagQueryResult>('/api/rag/query', {
        method: 'POST',
        body: JSON.stringify({ query: ragQuery.trim(), limit: 5 }),
      });
      setRagResult(res);
    } catch (err) {
      setRagError(err instanceof Error ? err.message : 'Unable to execute RAG retrieval.');
    } finally {
      setRagLoading(false);
    }
  };

  const handleWebCourseSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (webQuery.trim().length < 2) return;

    setWebLoading(true);
    setWebError(null);
    try {
      const res = await apiFetch<LiveCourseSearchResult>('/api/ai/search-courses', {
        method: 'POST',
        body: JSON.stringify({
          query: webQuery.trim(),
          pricingPreference: webPricingPref,
        }),
      });
      setWebResult(res);
    } catch (err) {
      setWebError(err instanceof Error ? err.message : 'Unable to run live web course search.');
    } finally {
      setWebLoading(false);
    }
  };

  const handleIngestVectors = async () => {
    setIngesting(true);
    setIngestMessage(null);
    try {
      const res = await apiFetch<{
        message: string;
        stats: { totalChunks: number; embeddedChunks: number };
      }>('/api/rag/ingest', { method: 'POST' });
      setIngestMessage(res.message);
      setIndexStats({
        totalChunks: res.stats.totalChunks,
        embeddedChunks: res.stats.embeddedChunks,
      });
    } catch (err) {
      setIngestMessage(err instanceof Error ? err.message : 'Vector indexing failed.');
    } finally {
      setIngesting(false);
    }
  };

  const pricingColorClass = (tier: 'free' | 'freemium' | 'paid') => {
    if (tier === 'free') return 'text-emerald-400';
    if (tier === 'freemium') return 'text-cyan-400';
    return 'text-amber-300';
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-50">
            Learning Courses, Resources & Grounded Search
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Curated free (majority) and worthwhile paid courses indexed in PostgreSQL pgvector,
            paired with live Google Search course discovery.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right text-xs text-slate-400">
            <span className="font-mono text-slate-200 tabular-nums">
              {indexStats.embeddedChunks}/{indexStats.totalChunks}
            </span>{' '}
            chunks embedded
          </div>
          <button
            type="button"
            disabled={ingesting}
            onClick={handleIngestVectors}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-200 whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>{ingesting ? 'Indexing Vectors...' : 'Index pgvector Embeddings'}</span>
          </button>
        </div>
      </div>

      {ingestMessage && (
        <div
          role="status"
          className="p-3.5 rounded-lg border border-cyan-500/30 bg-cyan-950/20 text-xs text-cyan-200"
        >
          {ingestMessage}
        </div>
      )}

      {/* Dual Assistant Panel: Grounded Curriculum RAG & Live Google Search Course Finder */}
      <section className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-50">
              {assistantTab === 'rag'
                ? 'Ask the Grounded Curriculum Assistant (pgvector RAG)'
                : 'Live Web Course Finder (Google Search Grounding)'}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {assistantTab === 'rag'
                ? 'Searches verified curriculum documents stored in PostgreSQL pgvector and synthesizes a strictly cited answer.'
                : `Uses Gemini with live Google Search to discover current free & paid courses tailored for ${profile?.department || 'Engineering'} (${profile?.academicYear || '1st Year'}).`}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#070B14] border border-slate-800 shrink-0 self-start">
            <button
              type="button"
              onClick={() => setAssistantTab('rag')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                assistantTab === 'rag'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Curriculum RAG</span>
            </button>
            <button
              type="button"
              onClick={() => setAssistantTab('web')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                assistantTab === 'web'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Live Google Search</span>
            </button>
          </div>
        </div>

        {assistantTab === 'rag' ? (
          <>
            <form onSubmit={handleRagSearch} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={ragQuery}
                onChange={(e) => setRagQuery(e.target.value)}
                placeholder="e.g. How do I avoid data leakage in scikit-learn? or Explain I2C pull-up resistors"
                aria-label="Search curated learning knowledge with RAG"
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={ragLoading || ragQuery.trim().length < 2}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>{ragLoading ? 'Retrieving...' : 'Retrieve & Synthesize'}</span>
              </button>
            </form>

            {ragError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200"
              >
                {ragError}
              </div>
            )}

            {ragResult && (
              <div className="pt-5 border-t border-slate-800/80 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-cyan-400 font-medium">
                    Retrieval:{' '}
                    {ragResult.retrievalMode === 'vector_pgvector'
                      ? 'pgvector Semantic Similarity'
                      : 'Verified Keyword Fallback'}
                    {' · '}
                    Summary:{' '}
                    {ragResult.synthesisMode === 'ai_enhanced'
                      ? 'AI-Generated Grounded Synthesis'
                      : 'Rule-Based Excerpt Summary'}
                  </span>
                  {(ragResult.retrievalFallbackReason || ragResult.synthesisFallbackReason) && (
                    <span className="text-amber-300">
                      {ragResult.retrievalFallbackReason || ragResult.synthesisFallbackReason}
                    </span>
                  )}
                </div>

                <div className="p-5 rounded-lg bg-[#080D19] border border-slate-800 space-y-3">
                  <p className="text-xs font-semibold text-blue-400">
                    {ragResult.synthesisMode === 'ai_enhanced'
                      ? 'AI-Generated Study Synthesis (Grounded in Retrieved Docs)'
                      : 'Retrieved Passage Summary'}
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {ragResult.synthesis.answer}
                  </p>
                  {ragResult.synthesis.keyTakeaways.length > 0 && (
                    <ul className="space-y-1.5 pt-2 text-xs text-slate-300 list-disc list-inside">
                      {ragResult.synthesis.keyTakeaways.map((pt, i) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </div>

                {ragResult.verifiedCitations.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-slate-400 mb-2">
                      Verified Retrieved Sources ({ragResult.verifiedCitations.length})
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {ragResult.verifiedCitations.map((cite) => (
                        <a
                          key={cite.resourceId}
                          href={cite.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3.5 rounded-lg border border-slate-800 bg-[#0A101E] hover:border-blue-500/60 transition-colors flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-100 truncate">
                              {cite.title}
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {cite.provider} · {cite.topic}
                            </p>
                          </div>
                          <ExternalLink className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <>
            <form onSubmit={handleWebCourseSearch} className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={webQuery}
                  onChange={(e) => setWebQuery(e.target.value)}
                  placeholder="e.g. Best free STM32 bare-metal courses or PyTorch & RAG courses for beginners"
                  aria-label="Search live web courses with Google Search grounding"
                  className="flex-1 px-4 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 text-slate-100 text-sm focus:border-cyan-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={webLoading || webQuery.trim().length < 2}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  <Globe className="w-4 h-4" />
                  <span>{webLoading ? 'Searching Google...' : 'Search Live Web'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-400">Pricing Focus:</span>
                {(
                  [
                    { value: 'all', label: 'Best Mix (Mostly Free)' },
                    { value: 'free', label: '100% Free Only' },
                    { value: 'paid', label: 'Paid & Certificates' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setWebPricingPref(opt.value)}
                    className={`px-3 py-1 rounded-md border transition-colors ${
                      webPricingPref === opt.value
                        ? 'border-cyan-500 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-800 bg-[#070B14] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </form>

            {webError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg border border-rose-500/40 bg-rose-950/30 text-sm text-rose-200"
              >
                {webError}
              </div>
            )}

            {webResult && (
              <div className="pt-5 border-t border-slate-800/80 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-cyan-400 font-medium">
                    {webResult.mode === 'google_search_grounded'
                      ? 'Grounded in Live Google Search Results'
                      : 'Live Web Search Unavailable'}
                  </span>
                  {webResult.fallbackReason && (
                    <span className="text-amber-300">{webResult.fallbackReason}</span>
                  )}
                </div>

                <div className="p-5 rounded-lg bg-[#080D19] border border-slate-800 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words">
                  {webResult.answer}
                </div>

                {webResult.webSources.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-slate-400 mb-2">
                      Google Search Web Citations ({webResult.webSources.length})
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {webResult.webSources.map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3.5 rounded-lg border border-slate-800 bg-[#0A101E] hover:border-cyan-500/60 transition-colors flex items-center justify-between gap-3"
                        >
                          <span className="text-xs font-medium text-slate-100 truncate">
                            {src.title}
                          </span>
                          <ExternalLink className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      {/* Curated Verified Resource Catalogue */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-50">
              Curated Free & Paid Course Library
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Showing{' '}
              <span className="font-mono text-emerald-400 tabular-nums">{pricingCounts.free}</span>{' '}
              Free ·{' '}
              <span className="font-mono text-cyan-400 tabular-nums">{pricingCounts.freemium}</span>{' '}
              Free-to-Audit ·{' '}
              <span className="font-mono text-amber-300 tabular-nums">{pricingCounts.paid}</span>{' '}
              Paid courses & official docs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filter courses or skills..."
                aria-label="Filter curated resources"
                className="pl-9 pr-3 py-2 rounded-lg bg-[#0D1322] border border-slate-700 text-slate-100 text-xs focus:border-blue-500 focus:outline-none w-52"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={careerOnly}
                onChange={(e) => setCareerOnly(e.target.checked)}
                className="accent-blue-500"
              />
              <span>My Career Track Only</span>
            </label>
          </div>
        </div>

        {/* Interactive Filter Bars */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Pricing Tier Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D1322] border border-slate-800">
            {PRICING_TIERS.map((tier) => (
              <button
                key={tier.value}
                type="button"
                onClick={() => setPricingTier(tier.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  pricingTier === tier.value
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {tier.label}
              </button>
            ))}
          </div>

          {/* Difficulty Filter */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0D1322] border border-slate-800">
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficulty(diff)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                  difficulty === diff
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Format Filter */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D1322] border border-slate-800">
            {RESOURCE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setResourceType(type)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${
                  resourceType === type
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-44 rounded-xl bg-[#0D1322] border border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : resources.length === 0 ? (
          <div className="p-8 rounded-xl border border-slate-800 bg-[#0D1322] text-center">
            <p className="text-sm text-slate-300">
              No curated courses or docs match your active filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setDifficulty('all');
                setResourceType('all');
                setPricingTier('all');
                setSearchTerm('');
                setCareerOnly(false);
              }}
              className="mt-3 text-xs text-blue-400 hover:underline"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {resources.map((r) => (
              <article
                key={r.id}
                className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-slate-400">
                    <span className={`font-semibold ${pricingColorClass(r.pricingTier)}`}>
                      {r.priceNote}
                    </span>
                    {' · '}
                    <span className="text-slate-200 font-medium">{r.skillName}</span>
                    {' · '}
                    <span className="capitalize">{r.difficulty}</span>
                    {' · '}
                    <span className="capitalize">{r.resourceType}</span>
                  </p>
                  <h4 className="mt-2 font-display text-base font-semibold text-slate-50">
                    {r.title}
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-400">Provider: {r.provider}</p>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed">{r.description}</p>
                  <p className="mt-3 text-xs text-slate-400">
                    <span className="text-slate-300 font-medium">Why recommended:</span>{' '}
                    {r.reasonForRecommendation}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">
                    Verified {r.sourceMetadata?.verifiedDate || '2026'}
                  </span>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 whitespace-nowrap"
                  >
                    <span>Open Official Course</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
