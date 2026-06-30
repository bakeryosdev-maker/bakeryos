'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  Info,
  Contact,
  MapPin,
  Landmark,
  ShoppingCart,
  CreditCard,
  Star,
  ChevronLeft,
  Plus,
  Building2,
  Phone,
  Mail,
  MapPinIcon,
  Globe,
  Hash,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { useToast } from '@/components/ui/toast';
import { createClient } from '@/lib/supabase/client';
import { updateSupplier } from '@/lib/supabase/actions';

interface ContactEntry {
  id?: string;
  name: string;
  email: string;
  phone: string;
  is_primary?: boolean;
  contact_type?: string;
}

interface PurchaseOrder {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  order_date: string;
  expected_delivery: string | null;
  notes: string | null;
}

interface SupplierData {
  id: string;
  supplier_code: string;
  name: string;
  category: string;
  gst_number: string;
  pan_number: string;
  payment_terms: string;
  website: string;
  tags: string[];
  notes: string;
  is_active: boolean;
  rating: number;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  latitude: string;
  longitude: string;
  bank_name: string;
  bank_account_holder: string;
  bank_account_number: string;
  bank_ifsc: string;
  credit_limit: number;
  outstanding_balance: number;
  total_purchases: number;
  last_order_date: string;
  avg_lead_time_days: number;
  contacts: ContactEntry[];
  orders: PurchaseOrder[];
}

const categoryLabels: Record<string, string> = {
  ingredient: 'Ingredient',
  packaging: 'Packaging',
  equipment: 'Equipment',
  other: 'Other',
};

const paymentTermLabels: Record<string, string> = {
  immediate: 'Immediate',
  net_15: 'Net 15',
  net_30: 'Net 30',
  net_60: 'Net 60',
  due_on_receipt: 'Due on Receipt',
};

const orderStatusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  shipped: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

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
  { value: 'orders', label: 'Orders', icon: ShoppingCart },
  { value: 'payments', label: 'Payments', icon: CreditCard },
];

async function fetchSupplier(id: string): Promise<SupplierData | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('suppliers')
    .select('*, contacts:supplier_contacts(*), orders:supplier_orders(*)')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    supplier_code: data.supplier_code ?? '',
    name: data.name ?? '',
    category: data.category ?? '',
    gst_number: data.gst_number ?? '',
    pan_number: data.pan_number ?? '',
    payment_terms: data.payment_terms ?? '',
    website: data.website ?? '',
    tags: data.tags ?? [],
    notes: data.notes ?? '',
    is_active: data.is_active ?? true,
    rating: data.rating ?? 0,
    street: data.street ?? '',
    city: data.city ?? '',
    state: data.state ?? '',
    zip: data.zip ?? '',
    country: data.country ?? '',
    latitude: data.latitude ?? '',
    longitude: data.longitude ?? '',
    bank_name: data.bank_name ?? '',
    bank_account_holder: data.bank_account_holder ?? '',
    bank_account_number: data.bank_account_number ?? '',
    bank_ifsc: data.bank_ifsc ?? '',
    credit_limit: data.credit_limit ?? 0,
    outstanding_balance: data.outstanding_balance ?? 0,
    total_purchases: data.total_purchases ?? 0,
    last_order_date: data.last_order_date ?? '',
    avg_lead_time_days: data.avg_lead_time_days ?? 0,
    contacts: data.contacts ?? [],
    orders: data.orders ?? [],
  };
}

function Skeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <div key={t.value} className="h-10 w-20 rounded-t bg-muted" />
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

function StarRating({ rating, interactive, onChange }: { rating: number; interactive?: boolean; onChange?: (r: number) => void }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onChange?.(star)}
          className={cn(interactive && 'cursor-pointer transition-transform hover:scale-110')}
        >
          <Star
            className={cn(
              'h-4 w-4',
              star <= rating
                ? 'fill-amber-400 text-amber-400'
                : 'fill-none text-muted-foreground/30',
            )}
          />
        </button>
      ))}
    </div>
  );
}

function DetailsTab({
  data,
  onChange,
  errors,
}: {
  data: SupplierData;
  onChange: (updates: Partial<SupplierData>) => void;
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
          label="Supplier Code"
          value={data.supplier_code}
          readOnly
          className="bg-muted/50"
        />
        <div className="flex items-center gap-4">
          <Toggle
            checked={data.is_active}
            onChange={(v) => onChange({ is_active: v })}
            label="Active Supplier"
          />
        </div>
        <Input
          label="Supplier Name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          error={errors.name}
          placeholder="Supplier name"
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
          value={data.gst_number}
          onChange={(e) => onChange({ gst_number: e.target.value })}
          placeholder="29ABCDE1234F1Z5"
        />
        <Input
          label="PAN Number"
          value={data.pan_number}
          onChange={(e) => onChange({ pan_number: e.target.value })}
          placeholder="ABCDE1234F"
        />
        <Select
          label="Payment Terms"
          value={data.payment_terms}
          onChange={(e) => onChange({ payment_terms: e.target.value })}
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
            placeholder="Additional notes..."
            rows={3}
          />
        </div>
        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-foreground">Rating</p>
          <div className="flex items-center gap-3">
            <StarRating rating={data.rating} interactive onChange={(r) => onChange({ rating: r })} />
            <span className="text-sm text-muted-foreground">({data.rating}/5)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactTab({
  data,
  onChange,
}: {
  data: SupplierData;
  onChange: (updates: Partial<SupplierData>) => void;
}) {
  const primaryContact = data.contacts.find((c) => c.is_primary) ?? data.contacts[0] ?? { name: '', email: '', phone: '', is_primary: true, contact_type: 'primary' };
  const secondaryContact = data.contacts.find((c) => !c.is_primary && c.contact_type === 'secondary') ?? { name: '', email: '', phone: '' };
  const additionalContacts = data.contacts.filter((c) => !c.is_primary && c.contact_type !== 'secondary');

  const updatePrimaryContact = (field: string, value: string) => {
    const updated = data.contacts.map((c) =>
      c.is_primary ? { ...c, [field]: value } : c,
    );
    if (!updated.some((c) => c.is_primary)) {
      updated.push({ name: primaryContact.name, email: primaryContact.email, phone: primaryContact.phone, is_primary: true, contact_type: 'primary', [field]: value });
    }
    onChange({ contacts: updated });
  };

  const updateSecondaryContact = (field: string, value: string) => {
    const idx = data.contacts.findIndex((c) => !c.is_primary && c.contact_type === 'secondary');
    if (idx >= 0) {
      const updated = data.contacts.map((c, i) => i === idx ? { ...c, [field]: value } : c);
      onChange({ contacts: updated });
    } else {
      onChange({ contacts: [...data.contacts, { name: '', email: '', phone: '', is_primary: false, contact_type: 'secondary', [field]: value }] });
    }
  };

  const addContact = () => {
    onChange({
      contacts: [...data.contacts, { name: '', email: '', phone: '', is_primary: false, contact_type: 'additional' }],
    });
  };

  const updateAdditionalContact = (index: number, field: string, value: string) => {
    const additionalIdx = data.contacts.filter((c) => !c.is_primary && c.contact_type !== 'secondary');
    const globalIdx = data.contacts.indexOf(additionalIdx[index]);
    const updated = data.contacts.map((c, i) => i === globalIdx ? { ...c, [field]: value } : c);
    onChange({ contacts: updated });
  };

  const removeContact = (index: number) => {
    const additionalIdx = data.contacts.filter((c) => !c.is_primary && c.contact_type !== 'secondary');
    const globalIdx = data.contacts.indexOf(additionalIdx[index]);
    onChange({
      contacts: data.contacts.filter((_, i) => i !== globalIdx),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Primary Contact</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Primary Contact Name"
            value={primaryContact.name}
            onChange={(e) => updatePrimaryContact('name', e.target.value)}
            placeholder="Rajesh Kumar"
          />
          <Input
            label="Email"
            type="email"
            value={primaryContact.email}
            onChange={(e) => updatePrimaryContact('email', e.target.value)}
            placeholder="rajesh@example.com"
          />
          <Input
            label="Phone"
            value={primaryContact.phone}
            onChange={(e) => updatePrimaryContact('phone', e.target.value)}
            placeholder="+91-98765-43201"
          />
        </div>
      </div>
      <div className="border-t border-border pt-6">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Secondary Contact</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Secondary Contact Name"
            value={secondaryContact.name}
            onChange={(e) => updateSecondaryContact('name', e.target.value)}
            placeholder="Anita Sharma"
          />
          <Input
            label="Secondary Email"
            type="email"
            value={secondaryContact.email}
            onChange={(e) => updateSecondaryContact('email', e.target.value)}
            placeholder="anita@example.com"
          />
          <Input
            label="Secondary Phone"
            value={secondaryContact.phone}
            onChange={(e) => updateSecondaryContact('phone', e.target.value)}
            placeholder="+91-98765-43209"
          />
        </div>
      </div>
      <div className="border-t border-border pt-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Additional Contacts</h3>
          <button
            type="button"
            onClick={addContact}
            className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Contact
          </button>
        </div>
        {additionalContacts.length > 0 ? (
          <div className="space-y-4">
            {additionalContacts.map((contact, index) => (
              <div key={contact.id ?? index} className="rounded-lg border border-border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Contact #{index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeContact(index)}
                    className="text-xs text-muted-foreground hover:text-destructive"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Input
                    value={contact.name}
                    onChange={(e) => updateAdditionalContact(index, 'name', e.target.value)}
                    placeholder="Contact name"
                  />
                  <Input
                    type="email"
                    value={contact.email}
                    onChange={(e) => updateAdditionalContact(index, 'email', e.target.value)}
                    placeholder="Email"
                  />
                  <Input
                    value={contact.phone}
                    onChange={(e) => updateAdditionalContact(index, 'phone', e.target.value)}
                    placeholder="Phone"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No additional contacts added yet.</p>
        )}
      </div>
    </div>
  );
}

function AddressTab({
  data,
  onChange,
}: {
  data: SupplierData;
  onChange: (updates: Partial<SupplierData>) => void;
}) {
  return (
    <div className="space-y-8">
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
      <div className="border-t border-border pt-6">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Geolocation</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Latitude"
            value={data.latitude}
            onChange={(e) => onChange({ latitude: e.target.value })}
            placeholder="12.9716"
          />
          <Input
            label="Longitude"
            value={data.longitude}
            onChange={(e) => onChange({ longitude: e.target.value })}
            placeholder="77.5946"
          />
        </div>
      </div>
    </div>
  );
}

function BankTab({
  data,
  onChange,
}: {
  data: SupplierData;
  onChange: (updates: Partial<SupplierData>) => void;
}) {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <Input
          label="Bank Name"
          value={data.bank_name}
          onChange={(e) => onChange({ bank_name: e.target.value })}
          placeholder="State Bank of India"
        />
        <Input
          label="Account Holder Name"
          value={data.bank_account_holder}
          onChange={(e) => onChange({ bank_account_holder: e.target.value })}
          placeholder="Golden Fields Flour Mill"
        />
        <Input
          label="Account Number"
          value={data.bank_account_number}
          onChange={(e) => onChange({ bank_account_number: e.target.value })}
          placeholder="XXXXXXXXXX1234"
        />
        <Input
          label="IFSC Code"
          value={data.bank_ifsc}
          onChange={(e) => onChange({ bank_ifsc: e.target.value })}
          placeholder="SBIN0001234"
        />
      </div>
      <div className="border-t border-border pt-6">
        <Input
          label="Credit Limit (₹)"
          type="number"
          min={0}
          value={String(data.credit_limit)}
          onChange={(e) => onChange({ credit_limit: parseFloat(e.target.value) || 0 })}
          className="max-w-xs"
        />
      </div>
    </div>
  );
}

function OrdersTab({ data }: { data: SupplierData }) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const orders = data.orders ?? [];
  const totalPages = Math.ceil(orders.length / pageSize);
  const paged = orders.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">Purchase Orders</h3>
        <button
          type="button"
          onClick={() => alert('New order form coming soon')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <Plus className="h-3.5 w-3.5" />
          New Order
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Order ID</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
              <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Total</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Date</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Expected</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paged.map((order) => (
              <tr key={order.id} className="hover:bg-muted/30">
                <td className="whitespace-nowrap px-3 py-2 font-medium text-foreground">
                  {order.order_number}
                </td>
                <td className="whitespace-nowrap px-3 py-2">
                  <span className={cn(
                    'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                    orderStatusColors[order.status] ?? 'bg-gray-100 text-gray-700',
                  )}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-foreground">
                  ₹{(order.total_amount ?? 0).toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                  {order.order_date}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                  {order.expected_delivery ?? '—'}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-muted-foreground">
                  No purchase orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <p>Showing {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, orders.length)} of {orders.length} orders</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-sm transition-colors',
                  page === currentPage
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-input bg-background text-foreground hover:bg-muted',
                )}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentsTab({ data }: { data: SupplierData }) {
  const creditUsed = data.outstanding_balance ?? 0;
  const creditLimit = data.credit_limit ?? 0;
  const creditPercent = creditLimit > 0 ? Math.min((creditUsed / creditLimit) * 100, 100) : 0;
  const isOverLimit = creditUsed > creditLimit;

  return (
    <div className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Outstanding Balance</p>
          <p className={cn(
            'mt-2 text-3xl font-bold tabular-nums',
            isOverLimit ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400',
          )}>
            ₹{(data.outstanding_balance ?? 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Total Purchases</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-foreground">
            ₹{(data.total_purchases ?? 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Avg. Lead Time</p>
          <p className="mt-2 text-3xl font-bold text-foreground">{data.avg_lead_time_days ?? 0} days</p>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium text-foreground">Credit Limit Usage</p>
          <p className="text-sm text-muted-foreground">
            ₹{(data.outstanding_balance ?? 0).toLocaleString('en-IN')} / ₹{(data.credit_limit ?? 0).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              isOverLimit ? 'bg-red-500' : creditPercent > 70 ? 'bg-amber-500' : 'bg-green-500',
            )}
            style={{ width: `${creditPercent}%` }}
          />
        </div>
        {isOverLimit && (
          <p className="mt-2 text-xs text-red-600 dark:text-red-400">
            Outstanding balance exceeds credit limit!
          </p>
        )}
      </div>

      <div className="rounded-xl border bg-card p-6">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Payment Summary</h3>
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Last Order Date</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.last_order_date || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Avg. Lead Time</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.avg_lead_time_days ?? 0} days</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Orders</p>
            <p className="mt-1 text-sm font-medium text-foreground">{(data.orders ?? []).length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function EditSupplierForm({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<SupplierData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { showToast } = useToast();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const supplier = await fetchSupplier(id);
      if (!cancelled) {
        setData(supplier);
        setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  const updateField = useCallback((updates: Partial<SupplierData>) => {
    setData((prev) => (prev ? { ...prev, ...updates } : prev));
    setErrors((prev) => {
      const next = { ...prev };
      Object.keys(updates).forEach((key) => delete next[key]);
      return next;
    });
  }, []);

  const validate = useCallback((): boolean => {
    const errs: Record<string, string> = {};
    if (!data) return false;
    if (!data.name.trim()) errs.name = 'Supplier name is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [data]);

  const handleSave = useCallback(async () => {
    if (!validate() || !data) return;
    setSaving(true);
    try {
      await updateSupplier(data.id, {
        name: data.name,
        category: data.category,
        gst_number: data.gst_number || null,
        pan_number: data.pan_number || null,
        payment_terms: data.payment_terms || null,
        website: data.website || null,
        tags: data.tags,
        notes: data.notes || null,
        is_active: data.is_active,
        rating: data.rating,
        street: data.street || null,
        city: data.city || null,
        state: data.state || null,
        zip: data.zip || null,
        country: data.country || null,
        latitude: data.latitude ? parseFloat(data.latitude) : null,
        longitude: data.longitude ? parseFloat(data.longitude) : null,
        bank_name: data.bank_name || null,
        bank_account_holder: data.bank_account_holder || null,
        bank_account_number: data.bank_account_number || null,
        bank_ifsc: data.bank_ifsc || null,
        credit_limit: data.credit_limit,
      });
      showToast('success', 'Supplier saved successfully!');
    } catch (err) {
      showToast('error', `Failed to save: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  }, [data, validate, showToast]);

  if (loading) return <Skeleton />;
  if (!data) return null;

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
          <TabPanel value="orders">
            <OrdersTab data={data} />
          </TabPanel>
          <TabPanel value="payments">
            <PaymentsTab data={data} />
          </TabPanel>

          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <Link
              href="/suppliers"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to Suppliers
            </Link>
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
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

export default function EditSupplierPage({ params }: { params: { id: string } }) {
  return <EditSupplierForm id={params.id}  />;
}
