export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatCurrencyFull(amount: number): string {
  return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export async function exportToCSV(filename: string, headers: string[], rows: string[][]) {
  const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportToPDF(filename: string) {
  window.print();
}

export function getDateRangePreset(preset: 'today' | 'thisWeek' | 'thisMonth' | 'lastMonth' | 'thisQuarter') {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);

  switch (preset) {
    case 'today':
      start.setHours(0, 0, 0, 0);
      break;
    case 'thisWeek': {
      const day = start.getDay();
      start.setDate(start.getDate() - ((day + 6) % 7));
      start.setHours(0, 0, 0, 0);
      break;
    }
    case 'thisMonth':
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(end.getMonth() + 1);
      end.setDate(0);
      break;
    case 'lastMonth':
      start.setMonth(start.getMonth() - 1);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      end.setDate(0);
      break;
    case 'thisQuarter': {
      const q = Math.floor(start.getMonth() / 3);
      start.setMonth(q * 3, 1);
      start.setHours(0, 0, 0, 0);
      end.setMonth(q * 3 + 3, 0);
      break;
    }
  }

  return {
    from: start.toISOString().split('T')[0],
    to: end.toISOString().split('T')[0],
  };
}

export function BarChart({
  data,
  height = 200,
  color = 'bg-primary',
  showLabels = true,
  maxValue,
}: {
  data: { label: string; value: number }[];
  height?: number;
  color?: string;
  showLabels?: boolean;
  maxValue?: number;
}) {
  const max = maxValue ?? Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
          {showLabels && (
            <span className="text-xs font-medium text-muted-foreground">
              {typeof d.value === 'number' && d.value >= 1000
                ? `${(d.value / 1000).toFixed(1)}k`
                : d.value}
            </span>
          )}
          <div
            className={`w-full max-w-[40px] rounded-t transition-all ${color}`}
            style={{
              height: `${Math.max((d.value / max) * (height - 24), 4)}px`,
              minHeight: '4px',
            }}
          />
          {showLabels && <span className="text-xs text-muted-foreground">{d.label}</span>}
        </div>
      ))}
    </div>
  );
}

export function FilterBar({
  from,
  to,
  onFromChange,
  onToChange,
  store,
  onStoreChange,
  stores,
  extraFilters,
}: {
  from: string;
  to: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
  store?: string;
  onStoreChange?: (v: string) => void;
  stores?: { value: string; label: string }[];
  extraFilters?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">From</label>
        <input
          type="date"
          value={from}
          onChange={(e) => onFromChange(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-muted-foreground">To</label>
        <input
          type="date"
          value={to}
          onChange={(e) => onToChange(e.target.value)}
          className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
        />
      </div>
      {stores && onStoreChange && (
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">Store</label>
          <select
            value={store}
            onChange={(e) => onStoreChange(e.target.value)}
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
          >
            <option value="">All Stores</option>
            {stores.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      )}
      {extraFilters}
    </div>
  );
}
