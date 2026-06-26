'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  PackageOpen,
  Package,
  ChevronDown,
  ChevronRight,
  DollarSign,
  Trash2,
  Plus,
  ClipboardCheck,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';
import { Input, Select } from '@/components/ui/input';

interface ProductData {
  id: string;
  productName: string;
  sku: string;
  unit: string;
  openingStock: number;
  unitCost: number;
  received: number;
  sold: number;
}

interface WasteRow {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  reason: string;
  notes: string;
}

interface StaffRow {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  consumedBy: string;
  notes: string;
}

interface FreeRow {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  reason: string;
  notes: string;
}

interface DenominationCount {
  [key: number]: number;
}

const wasteReasons = ['Damaged', 'Expired', 'Overproduction', 'Quality Issue', 'Other'];

const initialDenominations: DenominationCount = {
  2000: 0, 500: 0, 200: 0, 100: 0, 50: 0, 20: 0, 10: 0,
};

function SectionToggle({ isOpen, onToggle, title, icon: Icon }: {
  isOpen: boolean;
  onToggle: () => void;
  title: string;
  icon: typeof PackageOpen;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between text-left"
    >
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      </div>
      {isOpen ? <ChevronDown className="h-5 w-5 text-muted-foreground" /> : <ChevronRight className="h-5 w-5 text-muted-foreground" />}
    </button>
  );
}

function formatCurrency(value: number) {
  return `₹${value.toLocaleString('en-IN')}`;
}

function CollapsibleSection({ isOpen, onToggle, title, icon, children, className }: {
  isOpen: boolean;
  onToggle: () => void;
  title: string;
  icon: typeof PackageOpen;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-xl border bg-card shadow-sm', className)}>
      <div className="border-b px-6 py-4">
        <SectionToggle isOpen={isOpen} onToggle={onToggle} title={title} icon={icon} />
      </div>
      {isOpen && <div className="px-6 py-4">{children}</div>}
    </div>
  );
}

function OpeningStockSection({ expanded, onToggle, products }: {
  expanded: boolean;
  onToggle: () => void;
  products: ProductData[];
}) {
  const totalValue = products.reduce((sum, p) => sum + p.openingStock * p.unitCost, 0);

  return (
    <CollapsibleSection isOpen={expanded} onToggle={onToggle} title="Opening Stock" icon={PackageOpen}>
      <p className="mb-4 text-sm text-muted-foreground">Opening stock should match previous day&apos;s closing stock</p>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">SKU</th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Unit</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Opening Stock (Qty)</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Unit Cost (₹)</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Total Value (₹)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">{p.productName}</td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{p.unit}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{p.openingStock}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{formatCurrency(p.unitCost)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums font-medium text-foreground">{formatCurrency(p.openingStock * p.unitCost)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-muted/30 font-medium">
              <td colSpan={5} className="px-4 py-3 text-right text-sm text-foreground">Grand Total</td>
              <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{formatCurrency(totalValue)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </CollapsibleSection>
  );
}

function ReceivingSalesSection({ expanded, onToggle, products }: {
  expanded: boolean;
  onToggle: () => void;
  products: ProductData[];
}) {
  return (
    <CollapsibleSection isOpen={expanded} onToggle={onToggle} title="Receiving & Sales" icon={Package}>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Received</h3>
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                  <th className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Received Qty</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Unit</th>
                  <th className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-3 py-2 text-foreground">{p.productName}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-foreground">{p.received}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{p.unit}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-foreground">{formatCurrency(p.received * p.unitCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Sold</h3>
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                  <th className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Sold Qty</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Unit</th>
                  <th className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-muted/30">
                    <td className="whitespace-nowrap px-3 py-2 text-foreground">{p.productName}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-foreground">{p.sold}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{p.unit}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-foreground">{formatCurrency(p.sold * p.unitCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </CollapsibleSection>
  );
}

function DeductionsSection({ expanded, onToggle, tab, onTabChange, wasteRows, setWasteRows, staffRows, setStaffRows, freeRows, setFreeRows, products }: {
  expanded: boolean;
  onToggle: () => void;
  tab: 'waste' | 'staff' | 'free';
  onTabChange: (t: 'waste' | 'staff' | 'free') => void;
  wasteRows: WasteRow[];
  setWasteRows: (rows: WasteRow[]) => void;
  staffRows: StaffRow[];
  setStaffRows: (rows: StaffRow[]) => void;
  freeRows: FreeRow[];
  setFreeRows: (rows: FreeRow[]) => void;
  products: ProductData[];
}) {
  const addWasteRow = () => {
    const newRow: WasteRow = { id: crypto.randomUUID(), productId: products[0]?.id ?? '', productName: products[0]?.productName ?? '', quantity: 0, reason: '', notes: '' };
    setWasteRows([...wasteRows, newRow]);
  };

  const updateWasteRow = (id: string, field: keyof WasteRow, value: string | number) => {
    setWasteRows(wasteRows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const removeWasteRow = (id: string) => {
    setWasteRows(wasteRows.filter((r) => r.id !== id));
  };

  const addStaffRow = () => {
    const newRow: StaffRow = { id: crypto.randomUUID(), productId: products[0]?.id ?? '', productName: products[0]?.productName ?? '', quantity: 0, consumedBy: '', notes: '' };
    setStaffRows([...staffRows, newRow]);
  };

  const updateStaffRow = (id: string, field: keyof StaffRow, value: string | number) => {
    setStaffRows(staffRows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const removeStaffRow = (id: string) => {
    setStaffRows(staffRows.filter((r) => r.id !== id));
  };

  const addFreeRow = () => {
    const newRow: FreeRow = { id: crypto.randomUUID(), productId: products[0]?.id ?? '', productName: products[0]?.productName ?? '', quantity: 0, reason: '', notes: '' };
    setFreeRows([...freeRows, newRow]);
  };

  const updateFreeRow = (id: string, field: keyof FreeRow, value: string | number) => {
    setFreeRows(freeRows.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const removeFreeRow = (id: string) => {
    setFreeRows(freeRows.filter((r) => r.id !== id));
  };

  const tabs = [
    { value: 'waste' as const, label: 'Waste' },
    { value: 'staff' as const, label: 'Staff Consumption' },
    { value: 'free' as const, label: 'Free Items' },
  ];

  return (
    <CollapsibleSection isOpen={expanded} onToggle={onToggle} title="Deductions" icon={Trash2}>
      <div className="mb-4 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => onTabChange(t.value)}
            className={cn(
              'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
              tab === t.value
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'waste' && (
        <div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                  <th className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Wasted Qty</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Notes</th>
                  <th className="px-3 py-2 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {wasteRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-muted-foreground">No waste entries. Click &quot;Add Waste&quot; to record wastage.</td>
                  </tr>
                ) : (
                  wasteRows.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <select
                          value={row.productId}
                          onChange={(e) => {
                            const prod = products.find((p) => p.id === e.target.value);
                            updateWasteRow(row.id, 'productId', e.target.value);
                            updateWasteRow(row.id, 'productName', prod?.productName || '');
                          }}
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>{p.productName}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          value={row.quantity || ''}
                          onChange={(e) => updateWasteRow(row.id, 'quantity', Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-20 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <select
                          value={row.reason}
                          onChange={(e) => updateWasteRow(row.id, 'reason', e.target.value)}
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                          <option value="">Select reason</option>
                          {wasteReasons.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={row.notes}
                          onChange={(e) => updateWasteRow(row.id, 'notes', e.target.value)}
                          placeholder="Notes..."
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeWasteRow(row.id)}
                          className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={addWasteRow}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed border-input px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Plus className="h-4 w-4" />
            Add Waste
          </button>
        </div>
      )}

      {tab === 'staff' && (
        <div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                  <th className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Qty</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Consumed By</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Notes</th>
                  <th className="px-3 py-2 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {staffRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-muted-foreground">No staff consumption entries.</td>
                  </tr>
                ) : (
                  staffRows.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <select
                          value={row.productId}
                          onChange={(e) => {
                            const prod = products.find((p) => p.id === e.target.value);
                            updateStaffRow(row.id, 'productId', e.target.value);
                            updateStaffRow(row.id, 'productName', prod?.productName || '');
                          }}
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>{p.productName}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          value={row.quantity || ''}
                          onChange={(e) => updateStaffRow(row.id, 'quantity', Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-20 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={row.consumedBy}
                          onChange={(e) => updateStaffRow(row.id, 'consumedBy', e.target.value)}
                          placeholder="Staff name..."
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={row.notes}
                          onChange={(e) => updateStaffRow(row.id, 'notes', e.target.value)}
                          placeholder="Notes..."
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeStaffRow(row.id)}
                          className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={addStaffRow}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed border-input px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Plus className="h-4 w-4" />
            Add Staff Consumption
          </button>
        </div>
      )}

      {tab === 'free' && (
        <div>
          <div className="overflow-x-auto rounded-lg border">
            <table className="min-w-full divide-y divide-border text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
                  <th className="px-3 py-2 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Qty</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Reason</th>
                  <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Notes</th>
                  <th className="px-3 py-2 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {freeRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-muted-foreground">No free item entries.</td>
                  </tr>
                ) : (
                  freeRows.map((row) => (
                    <tr key={row.id} className="transition-colors hover:bg-muted/30">
                      <td className="px-3 py-2">
                        <select
                          value={row.productId}
                          onChange={(e) => {
                            const prod = products.find((p) => p.id === e.target.value);
                            updateFreeRow(row.id, 'productId', e.target.value);
                            updateFreeRow(row.id, 'productName', prod?.productName || '');
                          }}
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>{p.productName}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          value={row.quantity || ''}
                          onChange={(e) => updateFreeRow(row.id, 'quantity', Math.max(0, parseInt(e.target.value) || 0))}
                          className="w-20 rounded border border-input bg-background px-2 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={row.reason}
                          onChange={(e) => updateFreeRow(row.id, 'reason', e.target.value)}
                          placeholder="Reason..."
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={row.notes}
                          onChange={(e) => updateFreeRow(row.id, 'notes', e.target.value)}
                          placeholder="Notes..."
                          className="w-full rounded border border-input bg-background px-2 py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => removeFreeRow(row.id)}
                          className="rounded p-1 text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            onClick={addFreeRow}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-dashed border-input px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Plus className="h-4 w-4" />
            Add Free Item
          </button>
        </div>
      )}
    </CollapsibleSection>
  );
}

function ClosingStockSection({ expanded, onToggle, actualClosing, setActualClosing, wasteRows, staffRows, freeRows, products }: {
  expanded: boolean;
  onToggle: () => void;
  actualClosing: Record<string, number>;
  setActualClosing: (val: Record<string, number>) => void;
  wasteRows: WasteRow[];
  staffRows: StaffRow[];
  freeRows: FreeRow[];
  products: ProductData[];
}) {
  const getDeductions = useCallback((productId: string): { wasted: number; consumed: number; free: number } => {
    const wasted = wasteRows.filter((r) => r.productId === productId).reduce((s, r) => s + r.quantity, 0);
    const consumed = staffRows.filter((r) => r.productId === productId).reduce((s, r) => s + r.quantity, 0);
    const free = freeRows.filter((r) => r.productId === productId).reduce((s, r) => s + r.quantity, 0);
    return { wasted, consumed, free };
  }, [wasteRows, staffRows, freeRows]);

  const productData = useMemo(() => {
    return products.map((p) => {
      const { wasted, consumed, free } = getDeductions(p.id);
      const expectedClosing = p.openingStock + p.received - p.sold - wasted - consumed - free;
      const actual = actualClosing[p.id] ?? 0;
      const variance = expectedClosing - actual;
      return { ...p, expectedClosing, actual, variance };
    });
  }, [actualClosing, getDeductions, products]);

  const summary = useMemo(() => {
    const totalExpected = productData.reduce((s, p) => s + p.expectedClosing, 0);
    const totalActual = productData.reduce((s, p) => s + p.actual, 0);
    const totalVariance = productData.reduce((s, p) => s + p.variance, 0);
    return { totalExpected, totalActual, totalVariance };
  }, [productData]);

  return (
    <CollapsibleSection isOpen={expanded} onToggle={onToggle} title="Closing Stock" icon={ClipboardCheck}>
      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Product</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Expected Closing</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actual Closing</th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Variance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {productData.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-4 py-3 font-medium text-foreground">{p.productName}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{p.expectedClosing}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <input
                    type="number"
                    min={0}
                    value={actualClosing[p.id] ?? ''}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : Math.max(0, parseInt(e.target.value) || 0);
                      setActualClosing({ ...actualClosing, [p.id]: val === '' ? 0 : val });
                    }}
                    className={cn(
                      'w-24 rounded border px-2 py-1 text-right text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-ring',
                      'border-input bg-background text-foreground',
                    )}
                    placeholder="Enter count"
                  />
                </td>
                <td className={cn(
                  'whitespace-nowrap px-4 py-3 text-right tabular-nums font-medium',
                  p.variance > 0 ? 'text-red-600 dark:text-red-400' : p.variance === 0 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400',
                )}>
                  {p.variance > 0 ? `+${p.variance}` : p.variance}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-muted/30 font-medium">
              <td className="px-4 py-3 text-right text-sm text-foreground">Totals</td>
              <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{summary.totalExpected}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">{summary.totalActual}</td>
              <td className={cn(
                'whitespace-nowrap px-4 py-3 text-right tabular-nums font-semibold',
                summary.totalVariance > 0 ? 'text-red-600 dark:text-red-400' : summary.totalVariance === 0 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400',
              )}>
                {summary.totalVariance > 0 ? `+${summary.totalVariance}` : summary.totalVariance}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </CollapsibleSection>
  );
}

function CashReconciliationSection({ expanded, onToggle, cashExpected, setCashExpected, cashActual, setCashActual, cardTotal, setCardTotal, upiTotal, setUpiTotal, denominations, setDenominations }: {
  expanded: boolean;
  onToggle: () => void;
  cashExpected: number;
  setCashExpected: (v: number) => void;
  cashActual: number;
  setCashActual: (v: number) => void;
  cardTotal: number;
  setCardTotal: (v: number) => void;
  upiTotal: number;
  setUpiTotal: (v: number) => void;
  denominations: DenominationCount;
  setDenominations: (v: DenominationCount) => void;
}) {
  const cashVariance = cashExpected - cashActual;

  const totalFromDenominations = useMemo(() => {
    return Object.entries(denominations).reduce((sum, [denom, count]) => sum + parseInt(denom) * count, 0);
  }, [denominations]);

  const updateDenomination = (denom: number, count: number) => {
    setDenominations({ ...denominations, [denom]: Math.max(0, count) });
  };

  const denomList = [2000, 500, 200, 100, 50, 20, 10];

  return (
    <CollapsibleSection isOpen={expanded} onToggle={onToggle} title="Cash Reconciliation" icon={DollarSign}>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-4">
          <Input
            label="Cash Expected"
            type="number"
            value={cashExpected || ''}
            onChange={(e) => setCashExpected(parseInt(e.target.value) || 0)}
          />
          <Input
            label="Cash Actual"
            type="number"
            required
            value={cashActual || ''}
            onChange={(e) => setCashActual(parseInt(e.target.value) || 0)}
          />
          <Input
            label="Card Total"
            type="number"
            value={cardTotal || ''}
            onChange={(e) => setCardTotal(parseInt(e.target.value) || 0)}
          />
          <Input
            label="UPI Total"
            type="number"
            value={upiTotal || ''}
            onChange={(e) => setUpiTotal(parseInt(e.target.value) || 0)}
          />
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-foreground">Cash Variance</span>
              <span className={cn(
                'text-lg font-bold tabular-nums',
                cashVariance > 0 ? 'text-red-600 dark:text-red-400' : cashVariance === 0 ? 'text-green-600 dark:text-green-400' : 'text-amber-600 dark:text-amber-400',
              )}>
                {cashVariance > 0 ? `+${cashVariance}` : cashVariance}
              </span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Cash Denomination Breakdown</h3>
          <div className="space-y-2 rounded-lg border bg-card p-4">
            {denomList.map((denom) => (
              <div key={denom} className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-foreground w-20">₹{denom}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">x</span>
                  <input
                    type="number"
                    min={0}
                    value={denominations[denom] ?? 0}
                    onChange={(e) => updateDenomination(denom, parseInt(e.target.value) || 0)}
                    className="w-20 rounded border border-input bg-background px-2 py-1 text-right text-sm tabular-nums text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <span className="w-24 text-right text-sm tabular-nums text-muted-foreground">
                    = {formatCurrency(denom * (denominations[denom] ?? 0))}
                  </span>
                </div>
              </div>
            ))}
            <div className="border-t pt-3 mt-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-foreground">Total</span>
              <span className="text-lg font-bold tabular-nums text-foreground">{formatCurrency(totalFromDenominations)}</span>
            </div>
          </div>
        </div>
      </div>
    </CollapsibleSection>
  );
}

function HealthScoreDisplay({ score }: { score: number }) {
  const color = score >= 90 ? 'text-green-600' : score >= 70 ? 'text-amber-600' : 'text-red-600';
  const bgColor = score >= 90 ? 'bg-green-100 dark:bg-green-900/30' : score >= 70 ? 'bg-amber-100 dark:bg-amber-900/30' : 'bg-red-100 dark:bg-red-900/30';
  const label = score >= 90 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Fair' : 'Poor';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="rounded-2xl border bg-card p-8 shadow-2xl text-center max-w-sm mx-4 animate-in zoom-in-95">
        <div className={cn('mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full text-4xl font-bold', bgColor, color)}>
          {score}
        </div>
        <h3 className="text-xl font-bold text-foreground">Reconciliation Complete!</h3>
        <p className="mt-1 text-sm text-muted-foreground">Health Score</p>
        <div className="mt-2">
          <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold', bgColor, color)}>
            {label}
          </span>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          {score === 100 ? 'Perfect reconciliation — no variances detected.' :
           score >= 90 ? 'Minor variances found. Review and address them.' :
           score >= 70 ? 'Some variances detected. Consider investigating further.' :
           'Significant variances found. Immediate attention required.'}
        </p>
      </div>
    </div>
  );
}

interface ReconciliationContentProps {
  products: ProductData[];
  stores: { value: string; label: string }[];
}

export function ReconciliationContent({ products, stores }: ReconciliationContentProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [store, setStore] = useState(stores[0]?.value ?? 'downtown');
  const [sections, setSections] = useState({
    opening: true,
    receiving: true,
    deductions: true,
    closing: true,
    cash: true,
  });
  const [deductionTab, setDeductionTab] = useState<'waste' | 'staff' | 'free'>('waste');
  const [wasteRows, setWasteRows] = useState<WasteRow[]>([]);
  const [staffRows, setStaffRows] = useState<StaffRow[]>([]);
  const [freeRows, setFreeRows] = useState<FreeRow[]>([]);

  const [actualClosing, setActualClosing] = useState<Record<string, number>>({});
  const [cashExpected, setCashExpected] = useState(0);
  const [cashActual, setCashActual] = useState(0);
  const [cardTotal, setCardTotal] = useState(0);
  const [upiTotal, setUpiTotal] = useState(0);
  const [denominations, setDenominations] = useState<DenominationCount>({ ...initialDenominations });

  const [completed, setCompleted] = useState(false);
  const [showHealthScore, setShowHealthScore] = useState(false);
  const [validating, setValidating] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const hasClosingData = useMemo(() => {
    return Object.values(actualClosing).some((v) => v > 0);
  }, [actualClosing]);

  const toggleSection = (key: keyof typeof sections) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const healthScore = useMemo(() => {
    let score = 100;
    const cashVariance = cashExpected - cashActual;

    const getDeductions = (productId: string) => {
      const wasted = wasteRows.filter((r) => r.productId === productId).reduce((s, r) => s + r.quantity, 0);
      const consumed = staffRows.filter((r) => r.productId === productId).reduce((s, r) => s + r.quantity, 0);
      const free = freeRows.filter((r) => r.productId === productId).reduce((s, r) => s + r.quantity, 0);
      return { wasted, consumed, free };
    };

    products.forEach((p) => {
      const { wasted, consumed, free } = getDeductions(p.id);
      const expected = p.openingStock + p.received - p.sold - wasted - consumed - free;
      const actual = actualClosing[p.id] ?? 0;
      if (expected !== actual) score -= 10;
    });

    if (cashVariance > 0) score -= 20;
    if (cardTotal > 0) score -= 5;
    if (upiTotal > 0) score -= 5;

    return Math.max(0, score);
  }, [actualClosing, cashExpected, cashActual, cardTotal, upiTotal, wasteRows, staffRows, freeRows, products]);

  const validate = useCallback((): string[] => {
    const errs: string[] = [];
    if (!hasClosingData) errs.push('At least one product must have actual closing stock entered.');
    if (cashActual <= 0) errs.push('Cash actual amount is required and must be greater than 0.');
    return errs;
  }, [hasClosingData, cashActual]);

  const handleSaveDraft = () => {
    showToast('info', 'Reconciliation saved as draft.');
  };

  const handleComplete = () => {
    const errs = validate();
    setErrors(errs);
    if (errs.length > 0) {
      setValidating(true);
      return;
    }
    setCompleted(true);
    setShowHealthScore(true);
    showToast('success', 'Reconciliation completed successfully!');
    setTimeout(() => {
      router.push('/reconciliation');
    }, 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <Select
          label="Store"
          value={store}
          onChange={(e) => setStore(e.target.value)}
        >
          {stores.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </Select>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Date:</span>
          <span className="text-sm font-medium text-foreground">{today}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
            In Progress
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Health:</span>
          <span className={cn(
            'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
            healthScore >= 90 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
            healthScore >= 70 ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' :
            'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
          )}>
            {healthScore}%
          </span>
        </div>
      </div>

      <OpeningStockSection
        expanded={sections.opening}
        onToggle={() => toggleSection('opening')}
        products={products}
      />

      <ReceivingSalesSection
        expanded={sections.receiving}
        onToggle={() => toggleSection('receiving')}
        products={products}
      />

      <DeductionsSection
        expanded={sections.deductions}
        onToggle={() => toggleSection('deductions')}
        tab={deductionTab}
        onTabChange={setDeductionTab}
        wasteRows={wasteRows}
        setWasteRows={setWasteRows}
        staffRows={staffRows}
        setStaffRows={setStaffRows}
        freeRows={freeRows}
        setFreeRows={setFreeRows}
        products={products}
      />

      <ClosingStockSection
        expanded={sections.closing}
        onToggle={() => toggleSection('closing')}
        actualClosing={actualClosing}
        setActualClosing={setActualClosing}
        wasteRows={wasteRows}
        staffRows={staffRows}
        freeRows={freeRows}
        products={products}
      />

      <CashReconciliationSection
        expanded={sections.cash}
        onToggle={() => toggleSection('cash')}
        cashExpected={cashExpected}
        setCashExpected={setCashExpected}
        cashActual={cashActual}
        setCashActual={setCashActual}
        cardTotal={cardTotal}
        setCardTotal={setCardTotal}
        upiTotal={upiTotal}
        setUpiTotal={setUpiTotal}
        denominations={denominations}
        setDenominations={setDenominations}
      />

      {validating && errors.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-950/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div>
              <h4 className="text-sm font-semibold text-red-800 dark:text-red-300">Validation Errors</h4>
              <ul className="mt-1 list-inside list-disc text-sm text-red-700 dark:text-red-400">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-4 border-t pt-6">
        <button
          type="button"
          onClick={handleSaveDraft}
          className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-6 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
        >
          Save as Draft
        </button>
        <button
          type="button"
          onClick={handleComplete}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-amber-700"
        >
          <ClipboardCheck className="h-4 w-4" />
          Complete Reconciliation
        </button>
      </div>

      {showHealthScore && (
        <HealthScoreDisplay score={healthScore} />
      )}
    </div>
  );
}
