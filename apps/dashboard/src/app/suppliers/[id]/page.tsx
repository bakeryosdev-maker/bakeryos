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

interface ContactEntry {
  name: string;
  email: string;
  phone: string;
}

interface PurchaseOrder {
  id: string;
  orderId: string;
  store: string;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  items: number;
  total: number;
  date: string;
  expectedDate: string;
  deliveredDate: string | null;
}

interface PaymentRecord {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'payment' | 'purchase';
}

interface SupplierData {
  id: string;
  code: string;
  name: string;
  category: string;
  gstNumber: string;
  panNumber: string;
  paymentTerms: string;
  website: string;
  tags: string;
  notes: string;
  status: 'Active' | 'Inactive';
  rating: number;
  primaryContact: string;
  email: string;
  phone: string;
  secondaryContact: string;
  secondaryEmail: string;
  secondaryPhone: string;
  additionalContacts: ContactEntry[];
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  latitude: string;
  longitude: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  ifscCode: string;
  creditLimit: number;
  outstandingBalance: number;
  totalPurchases: number;
  lastOrderDate: string;
  avgLeadTime: string;
  orders: PurchaseOrder[];
  payments: PaymentRecord[];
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

const mockSuppliers: Record<string, SupplierData> = {
  '1': {
    id: '1', code: 'SUP-001', name: 'Golden Fields Flour Mill', category: 'ingredient',
    gstNumber: '29ABCDE1234F1Z5', panNumber: 'ABCDE1234F', paymentTerms: 'net_30',
    website: 'https://goldenfields.in', tags: 'artisan, organic, wholesale', notes: 'Premium flour supplier since 1995.',
    status: 'Active', rating: 5,
    primaryContact: 'Rajesh Kumar', email: 'rajesh@goldenfields.in', phone: '+91-98765-43201',
    secondaryContact: 'Anita Verma', secondaryEmail: 'anita@goldenfields.in', secondaryPhone: '+91-98765-43211',
    additionalContacts: [],
    street: '45, Industrial Area Phase II', city: 'Chandigarh', state: 'Punjab', zip: '160002', country: 'India',
    latitude: '30.7333', longitude: '76.7794',
    bankName: 'State Bank of India', accountHolder: 'Golden Fields Flour Mill', accountNumber: 'XXXXXXXX1234', ifscCode: 'SBIN0001234',
    creditLimit: 50000, outstandingBalance: 0, totalPurchases: 342000, lastOrderDate: '2026-06-15', avgLeadTime: '3 days',
    orders: [
      { id: 'po1', orderId: 'PO-2026-001', store: 'Downtown Bakery', status: 'delivered', items: 5, total: 28500, date: '2026-06-01', expectedDate: '2026-06-05', deliveredDate: '2026-06-04' },
      { id: 'po2', orderId: 'PO-2026-004', store: 'Westside Warehouse', status: 'shipped', items: 3, total: 18000, date: '2026-06-10', expectedDate: '2026-06-14', deliveredDate: null },
      { id: 'po3', orderId: 'PO-2026-008', store: 'Downtown Bakery', status: 'confirmed', items: 4, total: 22000, date: '2026-06-16', expectedDate: '2026-06-20', deliveredDate: null },
      { id: 'po4', orderId: 'PO-2026-012', store: 'East Side Bakery', status: 'pending', items: 2, total: 9500, date: '2026-06-18', expectedDate: '2026-06-22', deliveredDate: null },
      { id: 'po5', orderId: 'PO-2026-015', store: 'Central Cafe', status: 'delivered', items: 6, total: 34000, date: '2026-05-28', expectedDate: '2026-06-02', deliveredDate: '2026-06-01' },
    ],
    payments: [
      { id: 'pmt1', date: '2026-06-10', description: 'Payment for PO-2026-001', amount: -28500, type: 'payment' },
      { id: 'pmt2', date: '2026-06-05', description: 'Purchase - Flour (5 ton)', amount: 28500, type: 'purchase' },
      { id: 'pmt3', date: '2026-05-25', description: 'Payment for PO-2026-002', amount: -15000, type: 'payment' },
      { id: 'pmt4', date: '2026-05-20', description: 'Purchase - Flour (3 ton)', amount: 15000, type: 'purchase' },
    ],
  },
  '2': {
    id: '2', code: 'SUP-002', name: 'Sweet Crystals Sugar Co.', category: 'ingredient',
    gstNumber: '29FGHIJ5678K2L6', panNumber: 'FGHIJ5678K', paymentTerms: 'net_15',
    website: '', tags: 'sugar, wholesale', notes: '',
    status: 'Active', rating: 4,
    primaryContact: 'Priya Sharma', email: 'priya@sweetcrystals.in', phone: '+91-98765-43202',
    secondaryContact: '', secondaryEmail: '', secondaryPhone: '',
    additionalContacts: [],
    street: '12, Sugar Mill Road', city: 'Lucknow', state: 'Uttar Pradesh', zip: '226001', country: 'India',
    latitude: '26.8467', longitude: '80.9462',
    bankName: 'Punjab National Bank', accountHolder: 'Sweet Crystals Sugar Co.', accountNumber: 'XXXXXXXX5678', ifscCode: 'PUNB0005678',
    creditLimit: 30000, outstandingBalance: 12500, totalPurchases: 189000, lastOrderDate: '2026-06-12', avgLeadTime: '5 days',
    orders: [
      { id: 'po6', orderId: 'PO-2026-002', store: 'Downtown Bakery', status: 'delivered', items: 2, total: 12000, date: '2026-05-25', expectedDate: '2026-05-30', deliveredDate: '2026-05-28' },
      { id: 'po7', orderId: 'PO-2026-009', store: 'Central Cafe', status: 'shipped', items: 1, total: 6500, date: '2026-06-14', expectedDate: '2026-06-18', deliveredDate: null },
    ],
    payments: [
      { id: 'pmt5', date: '2026-06-01', description: 'Purchase - Sugar (500 kg)', amount: 12500, type: 'purchase' },
    ],
  },
  '3': {
    id: '3', code: 'SUP-003', name: 'FreshCrate Packaging Pvt Ltd', category: 'packaging',
    gstNumber: '29KLMNO9012P3M7', panNumber: 'KLMNO9012P', paymentTerms: 'net_30',
    website: 'https://freshcrate.com', tags: 'boxes, eco-friendly', notes: 'Sustainable packaging options available.',
    status: 'Active', rating: 3,
    primaryContact: 'Amit Patel', email: 'amit@freshcrate.com', phone: '+91-98765-43203',
    secondaryContact: 'Neha Kapoor', secondaryEmail: 'neha@freshcrate.com', secondaryPhone: '+91-98765-43212',
    additionalContacts: [],
    street: '78, Packaging Hub', city: 'Pune', state: 'Maharashtra', zip: '411001', country: 'India',
    latitude: '18.5204', longitude: '73.8567',
    bankName: 'HDFC Bank', accountHolder: 'FreshCrate Packaging Pvt Ltd', accountNumber: 'XXXXXXXX9012', ifscCode: 'HDFC0009012',
    creditLimit: 25000, outstandingBalance: 28000, totalPurchases: 156000, lastOrderDate: '2026-06-08', avgLeadTime: '4 days',
    orders: [
      { id: 'po8', orderId: 'PO-2026-003', store: 'Westside Warehouse', status: 'delivered', items: 10, total: 22000, date: '2026-05-20', expectedDate: '2026-05-25', deliveredDate: '2026-05-24' },
      { id: 'po9', orderId: 'PO-2026-010', store: 'Downtown Bakery', status: 'pending', items: 8, total: 18000, date: '2026-06-17', expectedDate: '2026-06-21', deliveredDate: null },
    ],
    payments: [
      { id: 'pmt6', date: '2026-06-05', description: 'Purchase - Boxes (1000 pcs)', amount: 28000, type: 'purchase' },
    ],
  },
  '4': {
    id: '4', code: 'SUP-004', name: 'Green Valley Dairy', category: 'ingredient',
    gstNumber: '29PQRST3456U4N8', panNumber: 'PQRST3456U', paymentTerms: 'due_on_receipt',
    website: '', tags: 'dairy, fresh, organic', notes: 'Fresh dairy delivery daily by 6 AM.',
    status: 'Active', rating: 5,
    primaryContact: 'Sneha Reddy', email: 'sneha@greenvalley.in', phone: '+91-98765-43204',
    secondaryContact: 'Mohan Rao', secondaryEmail: 'mohan@greenvalley.in', secondaryPhone: '+91-98765-43213',
    additionalContacts: [],
    street: '5, Dairy Farm Road', city: 'Bengaluru', state: 'Karnataka', zip: '560001', country: 'India',
    latitude: '12.9716', longitude: '77.5946',
    bankName: 'Canara Bank', accountHolder: 'Green Valley Dairy', accountNumber: 'XXXXXXXX3456', ifscCode: 'CANB0003456',
    creditLimit: 40000, outstandingBalance: 0, totalPurchases: 275000, lastOrderDate: '2026-06-17', avgLeadTime: '1 day',
    orders: [
      { id: 'po10', orderId: 'PO-2026-005', store: 'Central Cafe', status: 'delivered', items: 4, total: 8000, date: '2026-06-15', expectedDate: '2026-06-16', deliveredDate: '2026-06-16' },
      { id: 'po11', orderId: 'PO-2026-011', store: 'Downtown Bakery', status: 'confirmed', items: 6, total: 12000, date: '2026-06-18', expectedDate: '2026-06-19', deliveredDate: null },
    ],
    payments: [
      { id: 'pmt7', date: '2026-06-16', description: 'Payment for PO-2026-005', amount: -8000, type: 'payment' },
      { id: 'pmt8', date: '2026-06-15', description: 'Purchase - Dairy products', amount: 8000, type: 'purchase' },
    ],
  },
  '5': {
    id: '5', code: 'SUP-005', name: 'BakePro Equipment Solutions', category: 'equipment',
    gstNumber: '29UVWXY7890Z5P9', panNumber: 'UVWXY7890Z', paymentTerms: 'net_60',
    website: 'https://bakepro.com', tags: 'ovens, mixers, equipment', notes: 'Authorized service center for all BakePro equipment.',
    status: 'Active', rating: 4,
    primaryContact: 'Vikram Singh', email: 'vikram@bakepro.com', phone: '+91-98765-43205',
    secondaryContact: '', secondaryEmail: '', secondaryPhone: '',
    additionalContacts: [],
    street: '200, Tech Park Road', city: 'Gurugram', state: 'Haryana', zip: '122001', country: 'India',
    latitude: '28.4595', longitude: '77.0266',
    bankName: 'ICICI Bank', accountHolder: 'BakePro Equipment Solutions', accountNumber: 'XXXXXXXX7890', ifscCode: 'ICIC0007890',
    creditLimit: 100000, outstandingBalance: 45000, totalPurchases: 52000, lastOrderDate: '2026-05-30', avgLeadTime: '14 days',
    orders: [
      { id: 'po12', orderId: 'PO-2026-006', store: 'Downtown Bakery', status: 'delivered', items: 1, total: 45000, date: '2026-04-15', expectedDate: '2026-05-01', deliveredDate: '2026-04-28' },
    ],
    payments: [
      { id: 'pmt9', date: '2026-05-01', description: 'Purchase - Deck Oven', amount: 45000, type: 'purchase' },
    ],
  },
  '6': {
    id: '6', code: 'SUP-006', name: 'Organic Harvest Suppliers', category: 'ingredient',
    gstNumber: '29ZABCD1234E6Q1', panNumber: 'ZABCD1234E', paymentTerms: 'immediate',
    website: '', tags: 'organic, grains', notes: '',
    status: 'Inactive', rating: 4,
    primaryContact: 'Anita Gupta', email: 'anita@organicharvest.in', phone: '+91-98765-43206',
    secondaryContact: '', secondaryEmail: '', secondaryPhone: '',
    additionalContacts: [],
    street: '33, Organic Market', city: 'Jaipur', state: 'Rajasthan', zip: '302001', country: 'India',
    latitude: '26.9124', longitude: '75.7873',
    bankName: 'Bank of Baroda', accountHolder: 'Organic Harvest Suppliers', accountNumber: 'XXXXXXXX1234', ifscCode: 'BARB0001234',
    creditLimit: 20000, outstandingBalance: 0, totalPurchases: 89000, lastOrderDate: '2026-04-20', avgLeadTime: '4 days',
    orders: [],
    payments: [],
  },
  '7': {
    id: '7', code: 'SUP-007', name: 'BoxIt Corrugated & More', category: 'packaging',
    gstNumber: '29EFGHI5678J7R2', panNumber: 'EFGHI5678J', paymentTerms: 'net_15',
    website: '', tags: 'corrugated, boxes', notes: '',
    status: 'Active', rating: 3,
    primaryContact: 'Rohan Mehta', email: 'rohan@boxit.in', phone: '+91-98765-43207',
    secondaryContact: '', secondaryEmail: '', secondaryPhone: '',
    additionalContacts: [],
    street: '56, Industrial Estate', city: 'Ahmedabad', state: 'Gujarat', zip: '380001', country: 'India',
    latitude: '23.0225', longitude: '72.5714',
    bankName: 'Axis Bank', accountHolder: 'BoxIt Corrugated & More', accountNumber: 'XXXXXXXX5678', ifscCode: 'UTIB0005678',
    creditLimit: 15000, outstandingBalance: 8500, totalPurchases: 128000, lastOrderDate: '2026-06-10', avgLeadTime: '3 days',
    orders: [
      { id: 'po13', orderId: 'PO-2026-007', store: 'Westside Warehouse', status: 'delivered', items: 3, total: 8500, date: '2026-06-05', expectedDate: '2026-06-08', deliveredDate: '2026-06-07' },
    ],
    payments: [
      { id: 'pmt10', date: '2026-06-07', description: 'Purchase - Corrugated boxes', amount: 8500, type: 'purchase' },
    ],
  },
  '8': {
    id: '8', code: 'SUP-008', name: 'SpiceRoute Trading Co.', category: 'other',
    gstNumber: '29JKLMN9012O8S3', panNumber: 'JKLMN9012O', paymentTerms: 'net_30',
    website: 'https://spiceroute.com', tags: 'spices, trading, imports', notes: 'International spice importer.',
    status: 'Active', rating: 5,
    primaryContact: 'Deepa Nair', email: 'deepa@spiceroute.com', phone: '+91-98765-43208',
    secondaryContact: '', secondaryEmail: '', secondaryPhone: '',
    additionalContacts: [],
    street: '22, Trade Centre', city: 'Kochi', state: 'Kerala', zip: '682001', country: 'India',
    latitude: '9.9312', longitude: '76.2673',
    bankName: 'Federal Bank', accountHolder: 'SpiceRoute Trading Co.', accountNumber: 'XXXXXXXX9012', ifscCode: 'FDRL0009012',
    creditLimit: 10000, outstandingBalance: 3200, totalPurchases: 43000, lastOrderDate: '2026-06-05', avgLeadTime: '7 days',
    orders: [
      { id: 'po14', orderId: 'PO-2026-013', store: 'Downtown Bakery', status: 'delivered', items: 2, total: 3200, date: '2026-06-01', expectedDate: '2026-06-08', deliveredDate: '2026-06-06' },
    ],
    payments: [
      { id: 'pmt11', date: '2026-06-06', description: 'Purchase - Spices (assorted)', amount: 3200, type: 'purchase' },
    ],
  },
};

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
  const tags = data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      const newTags = [...tags, trimmed].join(', ');
      onChange({ tags: newTags });
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = tags.filter((t) => t !== tagToRemove).join(', ');
    onChange({ tags: newTags });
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
          value={data.code}
          readOnly
          className="bg-muted/50"
        />
        <div className="flex items-center gap-4">
          <Toggle
            checked={data.status === 'Active'}
            onChange={(v) => onChange({ status: v ? 'Active' : 'Inactive' })}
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
          value={data.gstNumber}
          onChange={(e) => onChange({ gstNumber: e.target.value })}
          placeholder="29ABCDE1234F1Z5"
        />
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
  const addContact = () => {
    onChange({
      additionalContacts: [...data.additionalContacts, { name: '', email: '', phone: '' }],
    });
  };

  const updateContact = (index: number, updates: Partial<ContactEntry>) => {
    const updated = data.additionalContacts.map((c, i) =>
      i === index ? { ...c, ...updates } : c,
    );
    onChange({ additionalContacts: updated });
  };

  const removeContact = (index: number) => {
    onChange({
      additionalContacts: data.additionalContacts.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-4 text-sm font-semibold text-foreground">Primary Contact</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Primary Contact Name"
            value={data.primaryContact}
            onChange={(e) => onChange({ primaryContact: e.target.value })}
            placeholder="Rajesh Kumar"
          />
          <Input
            label="Email"
            type="email"
            value={data.email}
            onChange={(e) => onChange({ email: e.target.value })}
            placeholder="rajesh@example.com"
          />
          <Input
            label="Phone"
            value={data.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
            placeholder="+91-98765-43201"
          />
        </div>
      </div>
      <div className="border-t border-border pt-6">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Secondary Contact</h3>
        <div className="grid gap-6 sm:grid-cols-2">
          <Input
            label="Secondary Contact Name"
            value={data.secondaryContact}
            onChange={(e) => onChange({ secondaryContact: e.target.value })}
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
        {data.additionalContacts.length > 0 ? (
          <div className="space-y-4">
            {data.additionalContacts.map((contact, index) => (
              <div key={index} className="rounded-lg border border-border p-4">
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
                    onChange={(e) => updateContact(index, { name: e.target.value })}
                    placeholder="Contact name"
                  />
                  <Input
                    type="email"
                    value={contact.email}
                    onChange={(e) => updateContact(index, { email: e.target.value })}
                    placeholder="Email"
                  />
                  <Input
                    value={contact.phone}
                    onChange={(e) => updateContact(index, { phone: e.target.value })}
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
          value={String(data.creditLimit)}
          onChange={(e) => onChange({ creditLimit: parseFloat(e.target.value) || 0 })}
          className="max-w-xs"
        />
      </div>
    </div>
  );
}

function OrdersTab({ data }: { data: SupplierData }) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;
  const totalPages = Math.ceil(data.orders.length / pageSize);
  const paged = data.orders.slice((currentPage - 1) * pageSize, currentPage * pageSize);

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
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Store</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
              <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Items</th>
              <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Total</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Date</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Expected</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Delivered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paged.map((order) => (
              <tr key={order.id} className="hover:bg-muted/30">
                <td className="whitespace-nowrap px-3 py-2 font-medium text-foreground">
                  {order.orderId}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                  {order.store}
                </td>
                <td className="whitespace-nowrap px-3 py-2">
                  <span className={cn(
                    'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
                    orderStatusColors[order.status],
                  )}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right text-foreground">
                  {order.items}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-foreground">
                  ₹{order.total.toLocaleString('en-IN')}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                  {order.date}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                  {order.expectedDate}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                  {order.deliveredDate || '—'}
                </td>
              </tr>
            ))}
            {data.orders.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-muted-foreground">
                  No purchase orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <p>Showing {(currentPage - 1) * pageSize + 1}-{Math.min(currentPage * pageSize, data.orders.length)} of {data.orders.length} orders</p>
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
  const creditUsed = data.outstandingBalance;
  const creditLimit = data.creditLimit;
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
            ₹{data.outstandingBalance.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Total Purchases</p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-foreground">
            ₹{data.totalPurchases.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">Avg. Lead Time</p>
          <p className="mt-2 text-3xl font-bold text-foreground">{data.avgLeadTime}</p>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium text-foreground">Credit Limit Usage</p>
          <p className="text-sm text-muted-foreground">
            ₹{data.outstandingBalance.toLocaleString('en-IN')} / ₹{data.creditLimit.toLocaleString('en-IN')}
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
            <p className="mt-1 text-sm font-medium text-foreground">{data.lastOrderDate}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Avg. Lead Time</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.avgLeadTime}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Orders</p>
            <p className="mt-1 text-sm font-medium text-foreground">{data.orders.length}</p>
          </div>
        </div>
      </div>

      {data.payments.length > 0 && (
        <div className="rounded-xl border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Recent Activity</h3>
          <div className="divide-y divide-border">
            {data.payments.map((pmt) => (
              <div key={pmt.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full',
                    pmt.type === 'payment'
                      ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
                  )}>
                    {pmt.type === 'payment' ? '↓' : '↑'}
                  </div>
                  <div>
                    <p className="text-sm text-foreground">{pmt.description}</p>
                    <p className="text-xs text-muted-foreground">{pmt.date}</p>
                  </div>
                </div>
                <span className={cn(
                  'text-sm font-medium tabular-nums',
                  pmt.type === 'payment' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
                )}>
                  {pmt.type === 'payment' ? '' : '+'}₹{Math.abs(pmt.amount).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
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
    const timer = setTimeout(() => {
      setData(mockSuppliers[id] || null);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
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

  const handleSave = useCallback(() => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Supplier saved successfully!');
    }, 1000);
  }, [validate, showToast]);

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
