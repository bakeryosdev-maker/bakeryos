'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, IndianRupee, HelpCircle, ChevronLeft } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';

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

const mockAnalysis: AnalysisEntry[] = [
  {
    id: '1', date: '2026-06-21', store: 'Downtown Bakery', category: 'Stock Variance',
    issue: 'Sourdough shortage due to over-baking',
    rootCause: 'Over-baking led to excess waste, reducing available stock',
    impact: 450, status: 'Resolved',
    description: 'Baker over-produced sourdough loaves during morning shift, resulting in 5 extra loaves that went stale. The over-baking was caused by a miscommunication about the daily order quantity.',
    actionTaken: 'Reviewed production schedule with baking team. Implemented daily pre-shift briefing.',
    owner: 'Alice Johnson',
  },
  {
    id: '2', date: '2026-06-21', store: 'Mall Kiosk', category: 'Cash Variance',
    issue: 'Cash register short by ₹200',
    rootCause: 'Incorrect change given to customer during peak hours',
    impact: 200, status: 'Open',
    description: 'End-of-day reconciliation showed a ₹200 shortage. CCTV review is pending but the most likely cause is incorrect change given during the lunch rush.',
    actionTaken: 'Pending - awaiting CCTV footage review',
    owner: 'Bob Martinez',
  },
  {
    id: '3', date: '2026-06-20', store: 'Downtown Bakery', category: 'Waste',
    issue: 'Bread wasted due to power outage',
    rootCause: '2-hour power outage stopped proofer, ruining dough batch',
    impact: 600, status: 'Resolved',
    description: 'A scheduled power maintenance by the city caused a 2-hour outage. The proofer stopped mid-cycle, ruining a full batch of bread dough worth ₹600.',
    actionTaken: 'Lodged complaint with power department. Installed UPS backup for proofer.',
    owner: 'Carol Chen',
  },
  {
    id: '4', date: '2026-06-20', store: 'Broadway Cafe', category: 'Stock Variance',
    issue: 'Croissant inventory mismatch',
    rootCause: 'Delivery short-counted by 8 units',
    impact: 320, status: 'Open',
    description: 'Morning delivery of frozen croissants was 8 units short of the invoice. The receiving staff did not verify the count at the time of delivery.',
    actionTaken: 'Contacted supplier for credit note. Retraining staff on receiving procedures.',
    owner: 'David Kim',
  },
  {
    id: '5', date: '2026-06-19', store: 'Mall Kiosk', category: 'Theft',
    issue: 'Suspected theft of packaged cookies',
    rootCause: 'Unsecured display near exit allowed walk-out',
    impact: 250, status: 'Open',
    description: 'Three packets of premium cookies (₹250 total) are unaccounted for. The display rack is located near the exit and staff were busy during the rush.',
    actionTaken: 'Relocating display away from exit. Security camera alignment being adjusted.',
    owner: 'Eva Torres',
  },
  {
    id: '6', date: '2026-06-19', store: 'Downtown Bakery', category: 'Damage',
    issue: 'Display case cracked during cleaning',
    rootCause: 'Improper cleaning technique using harsh tools',
    impact: 150, status: 'Resolved',
    description: 'A staff member used a metal scraper on the glass display case, causing a hairline crack. The case needs replacement.',
    actionTaken: 'Cleaning staff retrained on proper tools. Replacement case ordered.',
    owner: 'Frank Wilson',
  },
  {
    id: '7', date: '2026-06-18', store: 'Broadway Cafe', category: 'System Error',
    issue: 'POS not syncing sales data',
    rootCause: 'Network connectivity issue during afternoon shift',
    impact: 980, status: 'Resolved',
    description: 'The POS terminal lost network connectivity for 45 minutes, causing 12 transactions to not sync to the backend. Sales had to be manually entered.',
    actionTaken: 'IT team resolved network issue. All transactions reconciled manually.',
    owner: 'Grace Lee',
  },
  {
    id: '8', date: '2026-06-17', store: 'Mall Kiosk', category: 'Other',
    issue: 'Expired ingredients used in production',
    rootCause: 'Staff failed to rotate stock properly (FIFO violation)',
    impact: 500, status: 'Open',
    description: 'A batch of muffins was made with expired buttermilk, resulting in quality complaints. All muffins had to be discarded.',
    actionTaken: 'FIFO training scheduled for all production staff. Implementing date-label audits.',
    owner: 'Henry Brown',
  },
];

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
  const [entries] = useState<AnalysisEntry[]>(mockAnalysis);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  const filtered = entries.filter((e) => {
    if (categoryFilter !== 'All' && e.category !== categoryFilter) return false;
    if (statusFilter !== 'All' && e.status !== statusFilter) return false;
    return true;
  });

  const totalIssues = entries.length;
  const openIssues = entries.filter((e) => e.status === 'Open').length;
  const resolvedIssues = entries.filter((e) => e.status === 'Resolved').length;
  const totalImpact = entries.reduce((s, e) => s + e.impact, 0);

  const handleResolve = (entry: AnalysisEntry) => {
    showToast('success', `${entry.issue} marked as resolved.`);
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
