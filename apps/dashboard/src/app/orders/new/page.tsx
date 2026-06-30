'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Save,
  Loader2,
  User,
  Store,
  ShoppingCart,
  FileText,
  Plus,
  Trash2,
  Search,
  X,
  Check,
} from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui/tabs';
import { Input, Select, Textarea } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createCustomer, createOrder } from '@/lib/supabase/actions';
import { createClient } from '@/lib/supabase/client';

interface Customer {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  customer_group: string;
}

interface Store {
  id: string;
  name: string;
  slug: string;
}

interface Product {
  id: string;
  name: string;
  sku: string | null;
  price: number;
}

interface OrderItem {
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
}

const tabs = [
  { value: 'customer', label: 'Customer', icon: User },
  { value: 'store', label: 'Store', icon: Store },
  { value: 'items', label: 'Items', icon: ShoppingCart },
  { value: 'summary', label: 'Summary', icon: FileText },
];

function CustomerTab({
  selectedCustomer,
  onSelectCustomer,
}: {
  selectedCustomer: Customer | null;
  onSelectCustomer: (c: Customer | null) => void;
}) {
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newGroup, setNewGroup] = useState('regular');
  const [creating, setCreating] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const { showToast } = useToast();
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        // Don't close if clicking inside the results
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchCustomers = useCallback(async () => {
    if (!search.trim()) {
      setCustomers([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await supabase
        .from('customers')
        .select('id, full_name, email, phone, customer_group')
        .is('deleted_at', null)
        .or(`full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`)
        .limit(10);
      setCustomers(data ?? []);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [search, supabase]);

  useEffect(() => {
    const timer = setTimeout(searchCustomers, 300);
    return () => clearTimeout(timer);
  }, [searchCustomers]);

  const handleCreateCustomer = useCallback(async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const data = await createCustomer({
        full_name: newName,
        email: newEmail || undefined,
        phone: newPhone || undefined,
        customer_group: newGroup,
      });
      const created: Customer = {
        id: data.id,
        full_name: newName,
        email: newEmail || null,
        phone: newPhone || null,
        customer_group: newGroup,
      };
      onSelectCustomer(created);
      setShowNewForm(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewGroup('regular');
      showToast('success', 'Customer created!');
    } catch (err) {
      showToast('error', `Failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setCreating(false);
    }
  }, [newName, newEmail, newPhone, newGroup, onSelectCustomer, showToast]);

  return (
    <div className="space-y-6">
      {selectedCustomer ? (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 dark:bg-green-800">
                <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-medium text-foreground">{selectedCustomer.full_name}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedCustomer.email || selectedCustomer.phone || selectedCustomer.customer_group}
                </p>
              </div>
            </div>
            <button
              onClick={() => onSelectCustomer(null)}
              className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <>
      <div className="relative" ref={searchRef}>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or phone..."
              className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {loading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          )}

          {customers.length > 0 && (
            <div className="space-y-2">
              {customers.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onSelectCustomer(c)}
                  className="flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/50"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
                    {c.full_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{c.full_name}</p>
                    <p className="text-sm text-muted-foreground truncate">
                      {c.email || c.phone || 'No contact info'}
                    </p>
                  </div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                    {c.customer_group}
                  </span>
                </button>
              ))}
            </div>
          )}

          {search && !loading && customers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">No customers found.</p>
            </div>
          )}

          <div className="border-t border-border pt-4">
            {!showNewForm ? (
              <button
                onClick={() => setShowNewForm(true)}
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80"
              >
                <Plus className="h-4 w-4" /> Create New Customer
              </button>
            ) : (
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-foreground">New Customer</h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Full Name *"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="John Doe"
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="john@example.com"
                  />
                  <Input
                    label="Phone"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91-98765-43210"
                  />
                  <Select
                    label="Group"
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                  >
                    <option value="regular">Regular</option>
                    <option value="vip">VIP</option>
                    <option value="wholesale">Wholesale</option>
                    <option value="new">New</option>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCreateCustomer}
                    disabled={!newName.trim() || creating}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Create
                  </button>
                  <button
                    onClick={() => setShowNewForm(false)}
                    className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function StoreTab({
  selectedStore,
  onSelectStore,
}: {
  selectedStore: Store | null;
  onSelectStore: (s: Store) => void;
}) {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('stores')
        .select('id, name, slug')
        .eq('is_active', true)
        .order('name');
      setStores(data ?? []);
      setLoading(false);
    })();
  }, [supabase]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Select the store for this order.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {stores.map((store) => (
          <button
            key={store.id}
            onClick={() => onSelectStore(store)}
            className={cn(
              'flex items-center gap-3 rounded-lg border p-4 text-left transition-colors',
              selectedStore?.id === store.id
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'hover:bg-muted/50',
            )}
          >
            <div className={cn(
              'flex h-10 w-10 items-center justify-center rounded-lg',
              selectedStore?.id === store.id ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground',
            )}>
              <Store className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium text-foreground">{store.name}</p>
              <p className="text-sm text-muted-foreground">{store.slug}</p>
            </div>
            {selectedStore?.id === store.id && (
              <Check className="ml-auto h-5 w-5 text-primary" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

function ItemsTab({
  items,
  onUpdateItems,
}: {
  items: OrderItem[];
  onUpdateItems: (items: OrderItem[]) => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('products')
        .select('id, name, sku, price')
        .is('deleted_at', null)
        .order('name');
      setProducts(data ?? []);
      setLoading(false);
    })();
  }, [supabase]);

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products.slice(0, 20);
    return products
      .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase()))
      .slice(0, 20);
  }, [products, search]);

  const addItem = useCallback((product: Product) => {
    const existing = items.find((i) => i.product_id === product.id);
    if (existing) {
      onUpdateItems(
        items.map((i) =>
          i.product_id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        ),
      );
    } else {
      onUpdateItems([
        ...items,
        {
          product_id: product.id,
          product_name: product.name,
          quantity: 1,
          unit_price: product.price,
        },
      ]);
    }
    setSearch('');
    setShowDropdown(false);
  }, [items, onUpdateItems]);

  const addCustomItem = useCallback(() => {
    onUpdateItems([
      ...items,
      { product_id: null, product_name: '', quantity: 1, unit_price: 0 },
    ]);
  }, [items, onUpdateItems]);

  const updateItem = useCallback((index: number, field: keyof OrderItem, value: string | number) => {
    onUpdateItems(
      items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  }, [items, onUpdateItems]);

  const removeItem = useCallback((index: number) => {
    onUpdateItems(items.filter((_, i) => i !== index));
  }, [items, onUpdateItems]);

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{items.length} item(s) in this order</p>
        <button
          onClick={addCustomItem}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80"
        >
          <Plus className="h-4 w-4" /> Add Custom Item
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder="Search products to add..."
          className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {showDropdown && filteredProducts.length > 0 && (
          <div className="absolute z-10 mt-1 w-full rounded-lg border bg-card shadow-lg">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => addItem(product)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-muted/50 first:rounded-t-lg last:rounded-b-lg"
              >
                <div>
                  <p className="font-medium text-foreground">{product.name}</p>
                  {product.sku && (
                    <p className="text-xs text-muted-foreground">{product.sku}</p>
                  )}
                </div>
                <span className="font-medium text-foreground">₹{product.price.toLocaleString('en-IN')}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium w-24 text-right">Qty</th>
                <th className="px-4 py-3 font-medium w-32 text-right">Price</th>
                <th className="px-4 py-3 font-medium w-32 text-right">Subtotal</th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item, index) => (
                <tr key={index} className="bg-card">
                  <td className="px-4 py-3">
                    {item.product_id ? (
                      <span className="font-medium text-foreground">{item.product_name}</span>
                    ) : (
                      <input
                        type="text"
                        value={item.product_name}
                        onChange={(e) => updateItem(index, 'product_name', e.target.value)}
                        placeholder="Item name"
                        className="w-full rounded border border-input bg-background px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value) || 1)}
                      className="w-full rounded border border-input bg-background px-2 py-1 text-right text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={item.unit_price}
                      onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                      className="w-full rounded border border-input bg-background px-2 py-1 text-right text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-foreground">
                    ₹{(item.quantity * item.unit_price).toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => removeItem(index)}
                      className="rounded p-1 text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t bg-muted/30">
                <td colSpan={3} className="px-4 py-3 text-right font-medium text-muted-foreground">
                  Subtotal
                </td>
                <td className="px-4 py-3 text-right font-bold text-foreground">
                  ₹{subtotal.toLocaleString('en-IN')}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {items.length === 0 && (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <ShoppingCart className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">No items added yet. Search for products above or add custom items.</p>
        </div>
      )}
    </div>
  );
}

function SummaryTab({
  customer,
  store,
  items,
  notes,
  onNotesChange,
  advanceAmount,
  onAdvanceChange,
}: {
  customer: Customer | null;
  store: Store | null;
  items: OrderItem[];
  notes: string;
  onNotesChange: (v: string) => void;
  advanceAmount: string;
  onAdvanceChange: (v: string) => void;
}) {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Customer</p>
          <p className="font-medium text-foreground">{customer?.full_name || 'Walk-in'}</p>
          {customer?.phone && (
            <p className="text-sm text-muted-foreground">{customer.phone}</p>
          )}
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Store</p>
          <p className="font-medium text-foreground">{store?.name || '—'}</p>
        </div>
      </div>

      <div className="rounded-lg border p-4">
        <h4 className="mb-3 text-sm font-semibold text-foreground">Order Items ({items.length})</h4>
        {items.length > 0 ? (
          <div className="space-y-2">
            {items.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-foreground">
                  {item.product_name} × {item.quantity}
                </span>
                <span className="font-medium text-foreground">
                  ₹{(item.quantity * item.unit_price).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No items added</p>
        )}
      </div>

      <div className="rounded-lg border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium text-foreground">₹{subtotal.toLocaleString('en-IN')}</span>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="text-lg font-bold text-foreground">Total</span>
          <span className="text-lg font-bold text-foreground">₹{subtotal.toLocaleString('en-IN')}</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Advance Amount (₹)</label>
          <input
            type="number"
            min={0}
            max={subtotal}
            value={advanceAmount}
            onChange={(e) => onAdvanceChange(e.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {advanceAmount && parseFloat(advanceAmount) > 0 && (
            <p className="mt-1 text-sm text-muted-foreground">
              Balance: ₹{(subtotal - parseFloat(advanceAmount || '0')).toLocaleString('en-IN')}
            </p>
          )}
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="Order notes..."
            rows={3}
            className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
    </div>
  );
}

export default function NewOrderPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('customer');
  const [saving, setSaving] = useState(false);

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [notes, setNotes] = useState('');
  const [advanceAmount, setAdvanceAmount] = useState('');

  const canProceed = useMemo(() => {
    if (activeTab === 'customer') return true;
    if (activeTab === 'store') return !!store;
    if (activeTab === 'items') return items.length > 0;
    return true;
  }, [activeTab, store, items]);

  const handleSave = useCallback(async () => {
    if (!store) {
      showToast('error', 'Please select a store');
      setActiveTab('store');
      return;
    }
    if (items.length === 0) {
      showToast('error', 'Please add at least one item');
      setActiveTab('items');
      return;
    }

    setSaving(true);
    try {
      const order = await createOrder({
        store_id: store.id,
        customer_id: customer?.id || undefined,
        notes: notes || undefined,
        advance_amount: advanceAmount ? parseFloat(advanceAmount) : undefined,
        items: items.map((i) => ({
          product_id: i.product_id || undefined,
          product_name: i.product_name,
          quantity: i.quantity,
          unit_price: i.unit_price,
        })),
      });
      showToast('success', 'Order created successfully!');
      router.push(`/orders/${order.id}`);
    } catch (err) {
      showToast('error', `Failed to create order: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  }, [store, customer, items, notes, advanceAmount, showToast, router]);

  const tabIndex = tabs.findIndex((t) => t.value === activeTab);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">New Order</h1>
        <p className="mt-1 text-muted-foreground">Create a new customer order.</p>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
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
            <TabPanel value="customer">
              <CustomerTab selectedCustomer={customer} onSelectCustomer={setCustomer} />
            </TabPanel>
            <TabPanel value="store">
              <StoreTab selectedStore={store} onSelectStore={setStore} />
            </TabPanel>
            <TabPanel value="items">
              <ItemsTab items={items} onUpdateItems={setItems} />
            </TabPanel>
            <TabPanel value="summary">
              <SummaryTab
                customer={customer}
                store={store}
                items={items}
                notes={notes}
                onNotesChange={setNotes}
                advanceAmount={advanceAmount}
                onAdvanceChange={setAdvanceAmount}
              />
            </TabPanel>

            <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
              <button
                onClick={() => {
                  const prev = tabIndex > 0 ? tabIndex - 1 : 0;
                  setActiveTab(tabs[prev].value);
                }}
                disabled={tabIndex === 0}
                className="rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
              >
                Back
              </button>
              <div className="flex gap-2">
                {activeTab !== 'summary' ? (
                  <button
                    onClick={() => {
                      const next = tabIndex < tabs.length - 1 ? tabIndex + 1 : tabIndex;
                      setActiveTab(tabs[next].value);
                    }}
                    disabled={!canProceed}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-50"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={handleSave}
                    disabled={saving || items.length === 0 || !store}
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
                    {saving ? 'Creating...' : 'Create Order'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
