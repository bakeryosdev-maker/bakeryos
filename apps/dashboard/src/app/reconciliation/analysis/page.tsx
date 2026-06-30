'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, IndianRupee, HelpCircle, ChevronLeft } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { markRootCauseResolved } from '@/lib/supabase/actions';

interface AnalysisEntry {
  id: string;
  date: string;
  store: string;
  category: string;
  issue: string;
  rootCause: string;
  impact: number;
  status: 'Open' | 'Resolved';
  description: string;
  actionTaken: string;
  owner: string;
}

const categories = [
  'All', 'Stock Variance', 'Cash Variance', 'Waste', 'Theft', 'Damage', 'System Error', 'Other',
];

const categoryColors: Record<string, string> = {
  'Stock Variance': 'bg-blue-100 text-blue-800',
  'Cash Variance': 'bg-yellow-100 text-yellow-800',
  Waste: 'bg-orange-100 text-orange-800',
  Theft: 'bg-red-100 text-red-800',
  Damage: 'bg-purple-100 text-purple-800',
  'System Error': 'bg-gray-100 text-gray-800',
  Other: 'bg-slate-100 text-slate-800',
};

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="flex gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 w-36 rounded-lg bg-muted" />
        ))}
      </div>
      <div className="h-80 rounded-xl bg-muted" />
    </div>
  );
}

function AnalysisContent() {
  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<AnalysisEntry[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: analyses } = await supabase
          .from('root_cause_analyses')
          .select('*, daily_reconciliation!inner(store_id, reconciliation_date, stores(name))');
        if (analyses) {
          setEntries(analyses.map((a) => {
            const rec = a.daily_reconciliation as unknown as { store_id: string; reconciliation_date: string; stores?: { name: string } };
            return {
              id: a.id,
              date: rec?.reconciliation_date || '',
              store: (rec?.stores as { name: string })?.name || 'Unknown',
              category: a.category || '',
              issue: a.issue_description || '',
              rootCause: a.root_cause || '',
              impact: a.impact_amount || 0,
              status: (a.status === 'Resolved' ? 'Resolved' : 'Open') as 'Open' | 'Resolved',
              description: a.root_cause || '',
              actionTaken: a.action_taken || '',
              owner: a.action_owner || '',
            };
          }));
        }
      } catch {
        showToast('error', 'Failed to load analysis data');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [showToast]);

  const filtered = entries.filter((e) => {
    if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
    if (statusFilter !== 'All' && e.status !== statusFilter) return false;
    return true;
  });

  const totalIssues = entries.length;
  const openIssues = entries.filter((e) => e.status === 'Open').length;
  const resolvedIssues = entries.filter((e) => e.status === 'Resolved').length;
  const totalImpact = entries.reduce((s, e) => s + e.impact, 0);

  const handleResolve = async (entry: AnalysisEntry) => {
    try {
      await markRootCauseResolved(entry.id);
      setEntries((prev) => prev.map((e) => e.id === entry.id ? { ...e, status: 'Resolved' as const } : e));
      showToast('success', `${entry.issue} marked as resolved.`);
    } catch {
      showToast('error', 'Failed to resolve issue');
    }
  };

  if (loading) return <Skeleton />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <HelpCircle className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Total Issues</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{totalIssues}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <AlertTriangle className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Open Issues</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-yellow-600">{openIssues}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CheckCircle className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Resolved</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-green-600">{resolvedIssues}</p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <IndianRupee className="h-4 w-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Total Impact</span>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">₹{totalImpact.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {['All', 'Open', 'Resolved'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <span className="text-sm text-muted-foreground">
          {filtered.length} of {entries.length} issues
        </span>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <HelpCircle className="mb-2 h-10 w-10" />
            <p className="text-sm font-medium">No issues match the selected filters.</p>
          </div>
        ) : (
          filtered.map((entry) => (
            <div key={entry.id} className="rounded-xl border bg-card shadow-sm transition-all hover:shadow-md">
              <button
                onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                className="flex w-full items-center gap-4 px-4 py-3.5 text-left sm:px-6"
              >
                <div className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="text-sm text-muted-foreground">{entry.date}</span>
                  <span className="text-sm font-medium text-foreground">{entry.store}</span>
                  <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', categoryColors[entry.category] || '')}>
                    {entry.category}
                  </span>
                  <span className="text-sm font-medium text-foreground">{entry.issue}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-foreground">₹{entry.impact}</span>
                  <span className={cn(
                    'rounded-full px-2.5 py-0.5 text-xs font-medium',
                    entry.status === 'Resolved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800',
                  )}>
                    {entry.status}
                  </span>
                  <ChevronLeft className={cn(
                    'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                    expandedId === entry.id && '-rotate-90',
                  )} />
                </div>
              </button>
              {expandedId === entry.id && (
                <div className="border-t px-4 py-4 sm:px-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Description</p>
                      <p className="text-sm text-foreground">{entry.description}</p>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Root Cause</p>
                      <p className="text-sm text-foreground">{entry.rootCause}</p>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Action Taken</p>
                      <p className="text-sm text-foreground">{entry.actionTaken}</p>
                    </div>
                    <div>
                      <p className="mb-1 text-xs font-semibold uppercase text-muted-foreground">Owner</p>
                      <p className="text-sm text-foreground">{entry.owner}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    {entry.status === 'Open' && (
                      <button
                        onClick={() => handleResolve(entry)}
                        className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Mark as Resolved
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function ReconciliationAnalysisPage() {
  return <AnalysisContent />;
}
