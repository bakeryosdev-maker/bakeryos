'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Loader2 } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';

const registerOptions = ['Main Counter', 'Register 2', 'Drive-Thru', 'Kiosk'];
const storeOptions = ['Downtown Bakery', 'Mall Kiosk', 'Warehouse'];

interface FormData {
  register: string;
  store: string;
  openingBalance: string;
  notes: string;
}

function NewSessionForm() {
  const router = useRouter();
  const [data, setData] = useState<FormData>({
    register: '',
    store: '',
    openingBalance: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  const sessionNumber = 'CSH-26-00009';

  const updateField = useCallback((updates: Partial<FormData>) => {
    setData((prev) => ({ ...prev, ...updates }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data.register) errs.register = 'Register is required';
    if (!data.store) errs.store = 'Store is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Session opened!');
      setTimeout(() => router.push('/cash/sessions'), 1000);
    }, 1000);
  }, [validate, showToast, router]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Open New Session</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Session Number: <span className="font-mono font-medium text-foreground">{sessionNumber}</span>
          </p>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <Select
              label="Register"
              value={data.register}
              onChange={(e) => updateField({ register: e.target.value })}
              error={errors.register}
            >
              <option value="">Select register</option>
              {registerOptions.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </Select>
            <Select
              label="Store"
              value={data.store}
              onChange={(e) => updateField({ store: e.target.value })}
              error={errors.store}
            >
              <option value="">Select store</option>
              {storeOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
            <Input
              label="Opening Cash Amount"
              type="number"
              step="0.01"
              value={data.openingBalance}
              onChange={(e) => updateField({ openingBalance: e.target.value })}
              placeholder="5000.00"
            />
            <div className="sm:col-span-2">
              <Textarea
                label="Notes"
                value={data.notes}
                onChange={(e) => updateField({ notes: e.target.value })}
                placeholder="Optional notes about this session..."
                rows={3}
              />
            </div>
          </div>

          <div className="mt-8 flex items-center justify-end border-t border-border pt-6">
            <button
              onClick={handleSave}
              disabled={saving}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all',
                'hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? 'Opening...' : 'Open Session'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NewSessionPage() {
  return <NewSessionForm />;
}
