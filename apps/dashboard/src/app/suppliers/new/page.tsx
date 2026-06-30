'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  Info,
  Contact,
  MapPin,
  Landmark,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createSupplier } from '@/lib/supabase/actions';

interface NewSupplierData {
  name: string;
  category: string;
  gstNumber: string;
  panNumber: string;
  paymentTerms: string;
  website: string;
  tags: string[];
  notes: string;
  primaryContactName: string;
  primaryEmail: string;
  primaryPhone: string;
  secondaryContactName: string;
  secondaryEmail: string;
  secondaryPhone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  ifscCode: string;
  creditLimit: string;
}

const categoryOptions = ['ingredient', 'packaging', 'equipment', 'other'];
const paymentTermOptions = [
  { value: 'immediate', label: 'Immediate' },
  { value: 'net_15', label: 'Net 15' },
  { value: 'net_30', label: 'Net 30' },
  { value: 'net_60', label: 'Net 60' },
  { value: 'due_on_receipt', label: 'Due on Receipt' },
];

const tabs = [
  { value: 'details', label: 'Details', icon: Info },
  { value: 'contact', label: 'Contact', icon: Contact },
  { value: 'address', label: 'Address', icon: MapPin },
  { value: 'bank', label: 'Bank', icon: Landmark },
];

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <div key={t.value} className="h-10 w-24 rounded-t bg-muted" />
        ))}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-20 rounded bg-muted" />
            <div className="h-10 w-full rounded-lg bg-muted" />
          </div>
        ))}
      </div>
      <div className="h-10 w-32 rounded-lg bg-muted" />
    </div>
  );
}

function DetailsTab({
  data,
  onChange,
  errors,
}: {
  data: NewSupplierData;
  onChange: (updates: Partial<NewSupplierData>) => void;
  errors: Record<string, string>;
}) {
  const [tagInput, setTagInput] = useState('');
  const tags = data.tags ?? [];

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onChange({ tags: [...tags, trimmed] });
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    onChange({ tags: tags.filter((t) => t !== tagToRemove) });
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Supplier Name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          error={errors.name}
          placeholder="Golden Fields Flour Mill"
        />
        <Select
          label="Category"
          value={data.category}
          onChange={(e) => onChange({ category: e.target.value })}
        >
          <option value="">Select category</option>
          {categoryOptions.map((c) => (
            <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </Select>
        <Input
          label="GST Number"
          value={data.gstNumber}
          onChange={(e) => onChange({ gstNumber: e.target.value })}
          placeholder="29ABCDE1234F1Z5"
        />
        <p className="-mt-4 text-xs text-muted-foreground sm:col-span-2">Format: 15 characters (e.g., 29ABCDE1234F1Z5)</p>
        <Input
          label="PAN Number"
          value={data.panNumber}
          onChange={(e) => onChange({ panNumber: e.target.value })}
          placeholder="ABCDE1234F"
        />
        <Select
          label="Payment Terms"
          value={data.paymentTerms}
          onChange={(e) => onChange({ paymentTerms: e.target.value })}
        >
          <option value="">Select payment terms</option>
          {paymentTermOptions.map((pt) => (
            <option key={pt.value} value={pt.value}>{pt.label}</option>
          ))}
        </Select>
        <Input
          label="Website"
          type="url"
          value={data.website}
          onChange={(e) => onChange({ website: e.target.value })}
          placeholder="https://example.com"
        />
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-foreground">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="text-primary/60 hover:text-primary"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Type a tag and press Enter..."
              className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="button"
              onClick={addTag}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition-colors hover:bg-muted"
            >
              Add
            </button>
          </div>
        </div>
        <div className="sm:col-span-2">
          <Textarea
            label="Notes"
            value={data.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            placeholder="Additional notes about this supplier..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );
}

function ContactTab({
  data,
  onChange,
}: {
  data: NewSupplierData;
  onChange: (updates: Partial<NewSupplierData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Primary Contact</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Primary Contact Name"
            value={data.primaryContactName}
            onChange={(e) => onChange({ primaryContactName: e.target.value })}
            placeholder="Rajesh Kumar"
          />
          <Input
            label="Email"
            type="email"
            value={data.primaryEmail}
            onChange={(e) => onChange({ primaryEmail: e.target.value })}
            placeholder="rajesh@example.com"
          />
          <Input
            label="Phone"
            value={data.primaryPhone}
            onChange={(e) => onChange({ primaryPhone: e.target.value })}
            placeholder="+91-98765-43201"
          />
        </div>
      </div>
      <div className="border-t border-border pt-6">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Secondary Contact</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Secondary Contact Name"
            value={data.secondaryContactName}
            onChange={(e) => onChange({ secondaryContactName: e.target.value })}
            placeholder="Anita Sharma"
          />
          <Input
            label="Secondary Email"
            type="email"
            value={data.secondaryEmail}
            onChange={(e) => onChange({ secondaryEmail: e.target.value })}
            placeholder="anita@example.com"
          />
          <Input
            label="Secondary Phone"
            value={data.secondaryPhone}
            onChange={(e) => onChange({ secondaryPhone: e.target.value })}
            placeholder="+91-98765-43209"
          />
        </div>
      </div>
    </div>
  );
}

function AddressTab({
  data,
  onChange,
}: {
  data: NewSupplierData;
  onChange: (updates: Partial<NewSupplierData>) => void;
}) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Input
          label="Street"
          value={data.street}
          onChange={(e) => onChange({ street: e.target.value })}
          placeholder="123 Industrial Area"
        />
      </div>
      <Input
        label="City"
        value={data.city}
        onChange={(e) => onChange({ city: e.target.value })}
        placeholder="Mumbai"
      />
      <Input
        label="State"
        value={data.state}
        onChange={(e) => onChange({ state: e.target.value })}
        placeholder="Maharashtra"
      />
      <Input
        label="ZIP / Postal Code"
        value={data.zip}
        onChange={(e) => onChange({ zip: e.target.value })}
        placeholder="400001"
      />
      <Input
        label="Country"
        value={data.country}
        onChange={(e) => onChange({ country: e.target.value })}
        placeholder="India"
      />
    </div>
  );
}

function BankTab({
  data,
  onChange,
}: {
  data: NewSupplierData;
  onChange: (updates: Partial<NewSupplierData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Bank Name"
          value={data.bankName}
          onChange={(e) => onChange({ bankName: e.target.value })}
          placeholder="State Bank of India"
        />
        <Input
          label="Account Holder Name"
          value={data.accountHolder}
          onChange={(e) => onChange({ accountHolder: e.target.value })}
          placeholder="Golden Fields Flour Mill"
        />
        <Input
          label="Account Number"
          value={data.accountNumber}
          onChange={(e) => onChange({ accountNumber: e.target.value })}
          placeholder="XXXXXXXXXX1234"
        />
        <Input
          label="IFSC Code"
          value={data.ifscCode}
          onChange={(e) => onChange({ ifscCode: e.target.value })}
          placeholder="SBIN0001234"
        />
      </div>
      <div className="border-t border-border pt-6">
        <Input
          label="Credit Limit (₹)"
          type="number"
          min={0}
          value={data.creditLimit}
          onChange={(e) => onChange({ creditLimit: e.target.value })}
          placeholder="50000"
          className="max-w-xs"
        />
      </div>
    </div>
  );
}

function NewSupplierForm() {
  const router = useRouter();
  const [data, setData] = useState<NewSupplierData>({
    name: '',
    category: '',
    gstNumber: '',
    panNumber: '',
    paymentTerms: '',
    website: '',
    tags: [],
    notes: '',
    primaryContactName: '',
    primaryEmail: '',
    primaryPhone: '',
    secondaryContactName: '',
    secondaryEmail: '',
    secondaryPhone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    country: '',
    bankName: '',
    accountHolder: '',
    accountNumber: '',
    ifscCode: '',
    creditLimit: '',
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  const updateField = useCallback((updates: Partial<NewSupplierData>) => {
    setData((prev) => ({ ...prev, ...updates }));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data.name.trim()) errs.name = 'Supplier name is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const contacts: { name: string; email: string; phone: string; is_primary: boolean; contact_type: string }[] = [];
      if (data.primaryContactName || data.primaryEmail || data.primaryPhone) {
        contacts.push({
          name: data.primaryContactName,
          email: data.primaryEmail,
          phone: data.primaryPhone,
          is_primary: true,
          contact_type: 'primary',
        });
      }
      if (data.secondaryContactName || data.secondaryEmail || data.secondaryPhone) {
        contacts.push({
          name: data.secondaryContactName,
          email: data.secondaryEmail,
          phone: data.secondaryPhone,
          is_primary: false,
          contact_type: 'secondary',
        });
      }

      await createSupplier({
        name: data.name,
        category: data.category,
        gst_number: data.gstNumber || undefined,
        pan_number: data.panNumber || undefined,
        payment_terms: data.paymentTerms || undefined,
        website: data.website || undefined,
        tags: data.tags,
        notes: data.notes || undefined,
        street: data.street || undefined,
        city: data.city || undefined,
        state: data.state || undefined,
        zip: data.zip || undefined,
        country: data.country || undefined,
        bank_name: data.bankName || undefined,
        bank_account_holder: data.accountHolder || undefined,
        bank_account_number: data.accountNumber || undefined,
        bank_ifsc: data.ifscCode || undefined,
        credit_limit: data.creditLimit ? parseFloat(data.creditLimit) : undefined,
        contacts: contacts.length > 0 ? contacts : undefined,
      });
      showToast('success', 'Supplier created successfully!');
      router.push('/suppliers');
    } catch (err) {
      showToast('error', `Failed to create: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  }, [data, validate, showToast, router]);

  return (
    <div className="rounded-xl border bg-card shadow-sm">
      <Tabs defaultValue="details">
        <div className="border-b border-border px-6 pt-4">
          <TabList>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Tab key={tab.value} value={tab.value}>
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </span>
                </Tab>
              );
            })}
          </TabList>
        </div>

        <div className="p-6">
          <TabPanel value="details">
            <DetailsTab data={data} onChange={updateField} errors={errors} />
          </TabPanel>
          <TabPanel value="contact">
            <ContactTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="address">
            <AddressTab data={data} onChange={updateField} />
          </TabPanel>
          <TabPanel value="bank">
            <BankTab data={data} onChange={updateField} />
          </TabPanel>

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
              {saving ? 'Saving...' : 'Save Supplier'}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default function NewSupplierPage() {
  return <NewSupplierForm />;
}
