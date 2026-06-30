'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Loader2,
  Save,
  X,
} from 'lucide-react';
import { Input, Select } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { createCustomer } from '@/lib/supabase/actions';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useMemo } from 'react';

interface Customer {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  customer_group: string;
  total_orders: number;
  total_spent: number;
  created_at: string;
}

export default function CustomersList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newGroup, setNewGroup] = useState('regular');
  const [creating, setCreating] = useState(false);
  const { showToast } = useToast();
  const supabase = useMemo(() => createClient(), []);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('customers')
        .select('*')
        .is('deleted_at', null)
        .order('full_name');
      setCustomers(data ?? []);
    } catch {
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleCreate = useCallback(async () => {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await createCustomer({
        full_name: newName,
        email: newEmail || undefined,
        phone: newPhone || undefined,
        customer_group: newGroup,
      });
      showToast('success', 'Customer created!');
      setShowNewForm(false);
      setNewName('');
      setNewEmail('');
      setNewPhone('');
      setNewGroup('regular');
      fetchCustomers();
    } catch (err) {
      showToast('error', `Failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setCreating(false);
    }
  }, [newName, newEmail, newPhone, newGroup, showToast, fetchCustomers]);

  const filtered = customers.filter((c) =>
    !search ||
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  );

  const totalSpent = filtered.reduce((sum, c) => sum + (Number(c.total_spent) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <span className="text-sm text-muted-foreground">
            {filtered.length} customer{filtered.length !== 1 ? 's' : ''} · ₹{totalSpent.toLocaleString('en-IN')} total
          </span>
        </div>
        <button
          onClick={() => setShowNewForm(!showNewForm)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
        >
          {showNewForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showNewForm ? 'Close' : 'New Customer'}
        </button>
      </div>

      {showNewForm && (
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-foreground">New Customer</h3>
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
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleCreate}
              disabled={!newName.trim() || creating}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Create Customer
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

      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-muted-foreground">
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Email</th>
              <th className="px-6 py-4 font-medium">Phone</th>
              <th className="px-6 py-4 font-medium">Group</th>
              <th className="px-6 py-4 font-medium text-right">Orders</th>
              <th className="px-6 py-4 font-medium text-right">Total Spent</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((customer) => (
              <tr key={customer.id} className="border-b last:border-0 hover:bg-muted/30">
                <td className="px-6 py-4 font-medium text-foreground">
                  <Link href={`/customers/${customer.id}`} className="hover:text-primary transition-colors">
                    {customer.full_name}
                  </Link>
                </td>
                <td className="px-6 py-4 text-muted-foreground">{customer.email ?? '—'}</td>
                <td className="px-6 py-4 text-muted-foreground">{customer.phone ?? '—'}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                    {customer.customer_group}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-foreground">{customer.total_orders}</td>
                <td className="px-6 py-4 text-right font-medium text-foreground">
                  ₹{Number(customer.total_spent).toLocaleString('en-IN')}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                  {search ? 'No customers match your search.' : 'No customers yet. Create your first customer!'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
