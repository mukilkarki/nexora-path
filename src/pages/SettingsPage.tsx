import { useState } from 'react';
import { Database, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';

export function SettingsPage() {
  const { user, profile, signOutUser, apiFetch } = useAuth();
  const { navigate } = useRouter();
  const [ingesting, setIngesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSignOut = async () => {
    await signOutUser();
    navigate('/', { replace: true });
  };

  const handleRefreshRagIndex = async () => {
    setIngesting(true);
    setStatusMessage(null);
    try {
      const res = await apiFetch<{ message: string }>('/api/rag/ingest', { method: 'POST' });
      setStatusMessage(res.message);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Unable to refresh RAG embeddings.');
    } finally {
      setIngesting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div className="border-b border-slate-800/80 pb-6">
        <h2 className="font-display text-2xl font-bold text-slate-50">Account Settings</h2>
        <p className="mt-1 text-sm text-slate-400">
          Manage your authentication session, workspace shortcuts, and RAG retrieval index.
        </p>
      </div>

      {/* Connected Account Identity */}
      <section className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-4">
        <div className="flex items-center gap-2 text-xs text-cyan-400 font-medium">
          <ShieldCheck className="w-4 h-4" />
          <span>Authenticated Google Account</span>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2">
          <div>
            <dt className="text-xs text-slate-400">Student Name</dt>
            <dd className="mt-1 font-medium text-slate-100">
              {profile?.fullName || user?.displayName || 'Student'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Email Address</dt>
            <dd className="mt-1 font-medium text-slate-100">{profile?.email || user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Academic Year</dt>
            <dd className="mt-1 text-slate-200">{profile?.academicYear || '1st Year'}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Weekly Study Budget</dt>
            <dd className="mt-1 font-mono text-slate-200 tabular-nums">
              {profile?.weeklyHours ?? 8} hours / week
            </dd>
          </div>
        </dl>

        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100"
          >
            Edit Profile Fields
          </button>
          <button
            type="button"
            onClick={() => navigate('/onboarding')}
            className="px-4 py-2 rounded-lg border border-slate-700 hover:border-slate-500 text-xs font-medium text-slate-300"
          >
            Re-run Onboarding Wizard
          </button>
        </div>
      </section>

      {/* Curriculum Knowledge & RAG Index Maintenance */}
      <section className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] space-y-4">
        <h3 className="font-display text-base font-semibold text-slate-50">
          RAG Vector Index Maintenance
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed">
          Re-run document chunking and pgvector embedding generation across verified learning
          resources. If the embedding provider is unavailable, keyword search automatically stays active.
        </p>

        {statusMessage && (
          <p className="p-3 rounded-lg bg-[#070B14] border border-slate-800 text-xs text-cyan-300">
            {statusMessage}
          </p>
        )}

        <button
          type="button"
          disabled={ingesting}
          onClick={handleRefreshRagIndex}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100"
        >
          <Database className="w-3.5 h-3.5 text-cyan-400" />
          <span>{ingesting ? 'Indexing Embeddings...' : 'Refresh pgvector Embeddings'}</span>
        </button>
      </section>

      {/* Policies & Session Sign Out */}
      <section className="p-6 rounded-xl border border-slate-800/90 bg-[#0D1322] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-display text-base font-semibold text-slate-50">Session & Legal</h3>
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => navigate('/privacy')}
              className="hover:text-slate-200 underline"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigate('/terms')}
              className="hover:text-slate-200 underline"
            >
              Terms of Service
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 hover:bg-rose-950/50 text-rose-200 text-xs font-semibold whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out of NEXORA PATH</span>
        </button>
      </section>
    </div>
  );
}
