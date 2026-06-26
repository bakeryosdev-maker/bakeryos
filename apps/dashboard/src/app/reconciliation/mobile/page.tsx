'use client';

import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Plus,
  Minus,
  ClipboardCheck,
  Store,
  Package,
  ShoppingCart,
  Trash2,
  Banknote,
  FileText,
  CircleCheck,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';

const products = [
  { id: '1', name: 'Sourdough Loaf', price: 150, openingQty: 12 },
  { id: '2', name: 'Baguette', price: 80, openingQty: 8 },
  { id: '3', name: 'Croissant', price: 60, openingQty: 15 },
  { id: '4', name: 'Ciabatta', price: 90, openingQty: 6 },
  { id: '5', name: 'Brown Bread', price: 120, openingQty: 10 },
  { id: '6', name: 'Focaccia', price: 180, openingQty: 4 },
  { id: '7', name: 'Cinnamon Roll', price: 70, openingQty: 9 },
  { id: '8', name: 'Brioche', price: 110, openingQty: 7 },
];

const denominations = [2000, 500, 200, 100, 50, 20, 10];

const stores = [
  { id: '1', name: 'Downtown Bakery' },
  { id: '2', name: 'Mall Kiosk' },
  { id: '3', name: 'Warehouse' },
  { id: '4', name: 'Food Truck' },
];

type WasteType = 'Waste' | 'Staff' | 'Freebie';

interface WasteEntry {
  id: string;
  productId: string;
  quantity: number;
  type: WasteType;
  reason: string;
}

const stepLabels = [
  'Opening Stock',
  'Received & Sold',
  'Waste & Consumption',
  'Closing Stock',
  'Cash Count',
  'Review & Submit',
];

function formatCurrency(amount: number): string {
  return `\u20B9${amount.toLocaleString('en-IN')}`;
}

function calculateHealthScore(params: {
  stockVariance: number;
  cashVariance: number;
  wastePercentage: number;
}): { score: number; label: string; color: string } {
  let score = 100;
  score -= Math.min(Math.abs(params.stockVariance) * 2, 30);
  score -= Math.min(Math.abs(params.cashVariance) * 1, 30);
  score -= Math.min(params.wastePercentage * 5, 20);
  score = Math.max(0, Math.round(score));
  const label = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Needs Attention' : 'Critical';
  const color = score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600';
  return { score, label, color };
}

function StepIndicator({ currentStep }: { currentStep: number }) {
  const progress = ((currentStep) / (stepLabels.length - 1)) * 100;
  return (
    <div className="mb-6 space-y-2">
      <p className="text-base font-medium text-foreground">
        Step {currentStep + 1} of {stepLabels.length}: {stepLabels[currentStep]}
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function OpeningStockStep({ onNext }: { onNext: () => void }) {
  return (
    <div className="space-y-4">
      <p className="text-base text-muted-foreground">
        Review current opening stock levels for today.
      </p>
      {products.map((p) => (
        <div key={p.id} className="rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Package className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-lg font-medium text-foreground">{p.name}</p>
                <p className="text-sm text-muted-foreground">{p.openingQty} units</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{formatCurrency(p.price * p.openingQty)}</p>
          </div>
        </div>
      ))}
      <button
        onClick={onNext}
        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Next
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

function ReceivedSoldStep({
  onPrev,
  onNext,
}: {
  onPrev: () => void;
  onNext: () => void;
}) {
  const [received, setReceived] = useState<Record<string, number>>(
    Object.fromEntries(products.map((p) => [p.id, p.id === '1' ? 5 : 0])),
  );
  const [sold, setSold] = useState<Record<string, number>>(
    Object.fromEntries(products.map((p) => [p.id, p.id === '1' ? 10 : 0])),
  );

  function adjust(id: string, delta: number, type: 'received' | 'sold') {
    const setter = type === 'received' ? setReceived : setSold;
    const current = type === 'received' ? received : sold;
    setter({ ...current, [id]: Math.max(0, current[id] + delta) });
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">Received</h3>
        </div>
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p.id} className="rounded-xl border bg-card p-4">
              <p className="mb-3 text-base font-medium text-foreground">{p.name}</p>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => adjust(p.id, -1, 'received')}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-input bg-background transition-colors hover:bg-accent"
                >
                  <Minus className="h-5 w-5" />
                </button>
                <span className="min-w-[60px] text-center text-2xl font-bold text-foreground">
                  {received[p.id]}
                </span>
                <button
                  onClick={() => adjust(p.id, 1, 'received')}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-input bg-background transition-colors hover:bg-accent"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">Sold</h3>
        </div>
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p.id} className="rounded-xl border bg-card p-4">
              <p className="mb-3 text-base font-medium text-foreground">{p.name}</p>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => adjust(p.id, -1, 'sold')}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-input bg-background transition-colors hover:bg-accent"
                >
                  <Minus className="h-5 w-5" />
                </button>
                <span className="min-w-[60px] text-center text-2xl font-bold text-foreground">
                  {sold[p.id]}
                </span>
                <button
                  onClick={() => adjust(p.id, 1, 'sold')}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-input bg-background transition-colors hover:bg-accent"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onPrev}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-input bg-background text-base font-medium text-foreground transition-colors hover:bg-accent"
        >
          <ChevronLeft className="h-5 w-5" />
          Previous
        </button>
        <button
          onClick={onNext}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Next
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function WasteConsumptionStep({
  onPrev,
  onNext,
}: {
  onPrev: () => void;
  onNext: () => void;
}) {
  const [entries, setEntries] = useState<WasteEntry[]>([]);
  const [productId, setProductId] = useState(products[0].id);
  const [quantity, setQuantity] = useState('');
  const [type, setType] = useState<WasteType>('Waste');
  const [reason, setReason] = useState('Overbaked');

  function addEntry() {
    const qty = parseInt(quantity, 10);
    if (!qty || qty <= 0) return;
    setEntries([
      ...entries,
      { id: crypto.randomUUID(), productId, quantity: qty, type, reason },
    ]);
    setQuantity('');
  }

  function removeEntry(id: string) {
    setEntries(entries.filter((e) => e.id !== id));
  }

  const productMap = Object.fromEntries(products.map((p) => [p.id, p.name]));

  const totalWasteQty = entries
    .filter((e) => e.type === 'Waste')
    .reduce((s, e) => s + e.quantity, 0);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-4 space-y-4">
        <div className="w-full">
          <label className="mb-1.5 block text-base font-medium text-foreground">Product</label>
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="min-h-[48px] w-full rounded-lg border border-input bg-background px-3 text-lg text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="w-full">
          <label className="mb-1.5 block text-base font-medium text-foreground">Quantity</label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="0"
            className="min-h-[48px] w-full rounded-lg border border-input bg-background px-3 text-lg text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="w-full">
          <label className="mb-1.5 block text-base font-medium text-foreground">Type</label>
          <div className="flex overflow-hidden rounded-lg border border-input">
            {(['Waste', 'Staff', 'Freebie'] as WasteType[]).map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={cn(
                  'flex-1 py-3 text-base font-medium transition-colors',
                  type === t
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background text-foreground hover:bg-accent',
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full">
          <label className="mb-1.5 block text-base font-medium text-foreground">Reason</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="min-h-[48px] w-full rounded-lg border border-input bg-background px-3 text-lg text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="Overbaked">Overbaked</option>
            <option value="Damaged">Damaged</option>
            <option value="Expired">Expired</option>
            <option value="Quality Issue">Quality Issue</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <button
          onClick={addEntry}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-5 w-5" />
          Add Entry
        </button>
      </div>

      {entries.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-foreground">Entries ({entries.length})</h3>
          {entries.map((e) => (
            <div key={e.id} className="rounded-xl border bg-card p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-base font-medium text-foreground">{productMap[e.productId]}</p>
                  <p className="text-sm text-muted-foreground">Qty: {e.quantity} &middot; {e.type} &middot; {e.reason}</p>
                </div>
                <button
                  onClick={() => removeEntry(e.id)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-destructive transition-colors hover:bg-destructive/10"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={onPrev}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-input bg-background text-base font-medium text-foreground transition-colors hover:bg-accent"
        >
          <ChevronLeft className="h-5 w-5" />
          Previous
        </button>
        <button
          onClick={onNext}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Next
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function ClosingStockStep({
  onPrev,
  onNext,
}: {
  onPrev: () => void;
  onNext: () => void;
}) {
  const [actualCounts, setActualCounts] = useState<Record<string, string>>({});

  function setCount(id: string, value: string) {
    setActualCounts({ ...actualCounts, [id]: value });
  }

  return (
    <div className="space-y-6">
      <p className="text-base text-muted-foreground">
        Enter actual closing stock counts. Variance is calculated automatically.
      </p>

      {products.map((p) => {
        const openingQty = p.openingQty;
        const expected = openingQty;
        const actual = parseInt(actualCounts[p.id] || '0', 10) || 0;
        const variance = actual - expected;
        const isMatch = variance === 0;

        return (
          <div key={p.id} className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-lg font-medium text-foreground">{p.name}</p>
              <p className="text-sm text-muted-foreground">Expected: {expected}</p>
            </div>
            <input
              type="number"
              min="0"
              value={actualCounts[p.id] || ''}
              onChange={(e) => setCount(p.id, e.target.value)}
              placeholder="Enter actual count"
              className="min-h-[48px] w-full rounded-lg border border-input bg-background px-3 text-lg text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {actualCounts[p.id] !== undefined && actualCounts[p.id] !== '' && (
              <div className={cn('flex items-center gap-2', isMatch ? 'text-green-600' : 'text-red-600')}>
                {isMatch ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
                <span className="text-base font-medium">
                  Variance: {variance > 0 ? '+' : ''}{variance} unit{variance !== 1 ? 's' : ''}
                  {!isMatch && ` (${formatCurrency(Math.abs(variance) * p.price)})`}
                </span>
              </div>
            )}
          </div>
        );
      })}

      <div className="flex gap-3">
        <button
          onClick={onPrev}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-input bg-background text-base font-medium text-foreground transition-colors hover:bg-accent"
        >
          <ChevronLeft className="h-5 w-5" />
          Previous
        </button>
        <button
          onClick={onNext}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Next
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function CashCountStep({
  onPrev,
  onNext,
}: {
  onPrev: () => void;
  onNext: () => void;
}) {
  const [cashCounts, setCashCounts] = useState<Record<number, number>>(
    Object.fromEntries(denominations.map((d) => [d, 0])),
  );
  const [cashActual, setCashActual] = useState('');
  const [cardTotal, setCardTotal] = useState('');
  const [upiTotal, setUpiTotal] = useState('');

  function adjustDenom(denom: number, delta: number) {
    setCashCounts({
      ...cashCounts,
      [denom]: Math.max(0, cashCounts[denom] + delta),
    });
  }

  const totalFromDenominations = denominations.reduce(
    (sum, d) => sum + d * cashCounts[d],
    0,
  );

  const cashExpected = 12500;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-4 text-center">
        <p className="text-base text-muted-foreground">Cash Expected</p>
        <p className="text-3xl font-bold text-foreground">{formatCurrency(cashExpected)}</p>
      </div>

      <div className="w-full">
        <label className="mb-1.5 block text-base font-medium text-foreground">Cash Actual</label>
        <input
          type="number"
          min="0"
          value={cashActual}
          onChange={(e) => setCashActual(e.target.value)}
          placeholder="Enter cash count"
          className="min-h-[48px] w-full rounded-lg border border-input bg-background px-3 text-lg text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="rounded-xl border bg-card p-4">
        <h3 className="mb-4 text-lg font-semibold text-foreground">Cash Denominations</h3>
        <div className="space-y-3">
          {denominations.map((denom) => (
            <div key={denom} className="flex items-center justify-between rounded-lg border border-input bg-background px-3 py-2">
              <p className="text-lg font-bold text-foreground">{formatCurrency(denom)}</p>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => adjustDenom(denom, -1)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-input bg-background transition-colors hover:bg-accent"
                >
                  <Minus className="h-5 w-5" />
                </button>
                <span className="min-w-[40px] text-center text-2xl font-bold text-foreground">
                  {cashCounts[denom]}
                </span>
                <button
                  onClick={() => adjustDenom(denom, 1)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-input bg-background transition-colors hover:bg-accent"
                >
                  <Plus className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <p className="text-base font-medium text-muted-foreground">Total from denominations</p>
          <p className="text-2xl font-bold text-foreground">{formatCurrency(totalFromDenominations)}</p>
        </div>
      </div>

      <div className="w-full">
        <label className="mb-1.5 block text-base font-medium text-foreground">Card Total</label>
        <input
          type="number"
          min="0"
          value={cardTotal}
          onChange={(e) => setCardTotal(e.target.value)}
          placeholder="0"
          className="min-h-[48px] w-full rounded-lg border border-input bg-background px-3 text-lg text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="w-full">
        <label className="mb-1.5 block text-base font-medium text-foreground">UPI Total</label>
        <input
          type="number"
          min="0"
          value={upiTotal}
          onChange={(e) => setUpiTotal(e.target.value)}
          placeholder="0"
          className="min-h-[48px] w-full rounded-lg border border-input bg-background px-3 text-lg text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={onPrev}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-input bg-background text-base font-medium text-foreground transition-colors hover:bg-accent"
        >
          <ChevronLeft className="h-5 w-5" />
          Previous
        </button>
        <button
          onClick={onNext}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Next
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function ReviewSubmitStep({
  onPrev,
  onComplete,
}: {
  onPrev: () => void;
  onComplete: () => void;
}) {
  const openingTotal = products.reduce((s, p) => s + p.price * p.openingQty, 0);
  const receivedTotal = 5 * 150;
  const soldTotal = 10 * 150;
  const cashExpected = 12500;
  const cashActualVal = 12450;
  const cashVariance = cashActualVal - cashExpected;
  const closingTotal = 0;

  const health = calculateHealthScore({
    stockVariance: -50,
    cashVariance,
    wastePercentage: 2,
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-4 space-y-4">
        <h3 className="text-lg font-semibold text-foreground">Summary</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Opening Stock</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(openingTotal)}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Received</p>
            <p className="text-lg font-bold text-green-600">+{formatCurrency(receivedTotal)}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Sold</p>
            <p className="text-lg font-bold text-red-600">-{formatCurrency(soldTotal)}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Waste</p>
            <p className="text-lg font-bold text-red-600">-{formatCurrency(0)}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Closing Stock</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(closingTotal)}</p>
          </div>
          <div className="border-t border-border pt-3" />
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Cash Expected</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(cashExpected)}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Cash Actual</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(cashActualVal)}</p>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Cash Variance</p>
            <p className={cn('text-lg font-bold', cashVariance === 0 ? 'text-green-600' : 'text-red-600')}>
              {cashVariance > 0 ? '+' : ''}{formatCurrency(cashVariance)}
            </p>
          </div>
          <div className="border-t border-border pt-3" />
          <div className="flex items-center justify-between">
            <p className="text-base text-muted-foreground">Health Score</p>
            <p className={cn('text-2xl font-bold', health.color)}>
              {health.score}/100
            </p>
          </div>
          <p className={cn('text-center text-base font-medium', health.color)}>
            {health.label}
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onPrev}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg border border-input bg-background text-base font-medium text-foreground transition-colors hover:bg-accent"
        >
          <ChevronLeft className="h-5 w-5" />
          Previous
        </button>
        <button
          onClick={onComplete}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-base font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <FileText className="h-5 w-5" />
          Complete
        </button>
      </div>

      <button onClick={() => alert('Draft saved')} className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-dashed border-input bg-background text-base font-medium text-muted-foreground transition-colors hover:bg-accent">
        Save Draft
      </button>
    </div>
  );
}

function SuccessScreen({ healthScore }: { healthScore: number }) {
  const isGood = healthScore >= 60;
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className={cn('mb-6 flex h-20 w-20 items-center justify-center rounded-full', isGood ? 'bg-green-100 dark:bg-green-900/30' : 'bg-yellow-100 dark:bg-yellow-900/30')}>
        {isGood
          ? <CircleCheck className="h-10 w-10 text-green-600" />
          : <AlertTriangle className="h-10 w-10 text-yellow-600" />
        }
      </div>
      <h2 className="mb-2 text-2xl font-bold text-foreground">Reconciliation Complete</h2>
      <p className="mb-6 text-base text-muted-foreground">
        Daily reconciliation has been submitted successfully.
      </p>
      <div className="rounded-xl border bg-card p-6">
        <p className="text-base text-muted-foreground">Health Score</p>
        <p className={cn('text-4xl font-bold', isGood ? 'text-green-600' : 'text-yellow-600')}>
          {healthScore}/100
        </p>
        <p className={cn('mt-2 text-base font-medium', isGood ? 'text-green-600' : 'text-yellow-600')}>
          {isGood ? 'Great job!' : 'Needs improvement'}
        </p>
      </div>
    </div>
  );
}

export default function MobileReconciliationPage() {
  const [step, setStep] = useState(0);
  const [storeId, setStoreId] = useState(stores[0].id);
  const [completed, setCompleted] = useState(false);
  const [healthScore] = useState(78);

  if (completed) {
    return (
      <div className="mx-auto max-w-lg px-4 py-6">
        <SuccessScreen healthScore={healthScore} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Store className="h-6 w-6 text-muted-foreground" />
        <h1 className="text-2xl font-bold text-foreground">Daily Reconciliation</h1>
      </div>

      <div className="mb-6 w-full">
        <select
          value={storeId}
          onChange={(e) => setStoreId(e.target.value)}
          className="min-h-[48px] w-full rounded-lg border border-input bg-background px-3 text-lg text-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {stores.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </div>

      <StepIndicator currentStep={step} />

      {step === 0 && <OpeningStockStep onNext={() => setStep(1)} />}
      {step === 1 && <ReceivedSoldStep onPrev={() => setStep(0)} onNext={() => setStep(2)} />}
      {step === 2 && <WasteConsumptionStep onPrev={() => setStep(1)} onNext={() => setStep(3)} />}
      {step === 3 && <ClosingStockStep onPrev={() => setStep(2)} onNext={() => setStep(4)} />}
      {step === 4 && <CashCountStep onPrev={() => setStep(3)} onNext={() => setStep(5)} />}
      {step === 5 && <ReviewSubmitStep onPrev={() => setStep(4)} onComplete={() => setCompleted(true)} />}
    </div>
  );
}
