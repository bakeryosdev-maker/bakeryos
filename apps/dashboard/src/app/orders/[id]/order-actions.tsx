'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, CheckCircle, XCircle, ChefHat, PackageCheck } from 'lucide-react';
import { cn } from '@bakeryos/ui';
import { useToast } from '@/components/ui/toast';
import { updateOrderStatus } from '@/lib/supabase/actions';

const statusFlow: Record<string, { label: string; next: string; icon: typeof CheckCircle; color: string }[]> = {
  pending: [
    { label: 'Confirm', next: 'confirmed', icon: CheckCircle, color: 'bg-blue-600 hover:bg-blue-700 text-white' },
    { label: 'Cancel', next: 'cancelled', icon: XCircle, color: 'bg-red-600 hover:bg-red-700 text-white' },
  ],
  confirmed: [
    { label: 'Start Preparing', next: 'preparing', icon: ChefHat, color: 'bg-purple-600 hover:bg-purple-700 text-white' },
    { label: 'Cancel', next: 'cancelled', icon: XCircle, color: 'bg-red-600 hover:bg-red-700 text-white' },
  ],
  preparing: [
    { label: 'Mark Ready', next: 'ready', icon: PackageCheck, color: 'bg-orange-600 hover:bg-orange-700 text-white' },
    { label: 'Cancel', next: 'cancelled', icon: XCircle, color: 'bg-red-600 hover:bg-red-700 text-white' },
  ],
  ready: [
    { label: 'Complete', next: 'completed', icon: CheckCircle, color: 'bg-green-600 hover:bg-green-700 text-white' },
  ],
};

export default function OrderActions({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  const handleStatusChange = useCallback(async (newStatus: string) => {
    setLoading(newStatus);
    try {
      await updateOrderStatus(orderId, newStatus);
      showToast('success', `Order ${newStatus}`);
      router.refresh();
    } catch (err) {
      showToast('error', `Failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setLoading(null);
    }
  }, [orderId, showToast, router]);

  const actions = statusFlow[currentStatus];
  if (!actions || actions.length === 0) return null;

  return (
    <div className="mt-6 flex items-center gap-3">
      <span className="text-sm text-muted-foreground">Actions:</span>
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <button
            key={action.next}
            onClick={() => handleStatusChange(action.next)}
            disabled={loading !== null}
            className={cn(
              'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-all',
              'disabled:cursor-not-allowed disabled:opacity-50',
              action.color,
            )}
          >
            {loading === action.next ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Icon className="h-4 w-4" />
            )}
            {action.label}
          </button>
        );
      })}
    </div>
  );
}
