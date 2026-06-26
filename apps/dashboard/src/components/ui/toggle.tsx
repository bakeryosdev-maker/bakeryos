'use client';

import { cn } from '@bakeryos/ui';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  id?: string;
}

export function Toggle({ checked, onChange, disabled, label, id }: ToggleProps) {
  const toggleId = id || crypto.randomUUID();

  return (
    <label
      htmlFor={toggleId}
      className={cn(
        'inline-flex items-center gap-3',
        disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
      )}
    >
      <div className="relative">
        <input
          id={toggleId}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="sr-only"
        />
        <div
          className={cn(
            'h-6 w-11 rounded-full transition-colors',
            checked
              ? 'bg-primary'
              : 'bg-input',
          )}
        >
          <div
            className={cn(
              'h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
              'translate-y-0.5',
              checked ? 'translate-x-[1.375rem]' : 'translate-x-0.5',
            )}
          />
        </div>
      </div>
      {label && (
        <span className="text-sm font-medium text-foreground">{label}</span>
      )}
    </label>
  );
}
