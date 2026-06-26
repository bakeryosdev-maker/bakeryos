'use client';

import { useState, useEffect } from 'react';
import {
  Palette, Sun, Moon, Monitor, Check, Save, ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/ui/toast';
import { cn } from '@bakeryos/ui';

type ColorScheme = 'light' | 'dark' | 'system';
type PrimaryColor = 'amber' | 'blue' | 'green' | 'purple' | 'rose' | 'teal';
type FontSize = 'small' | 'medium' | 'large';
type SidebarStyle = 'icons-only' | 'icons-labels' | 'collapsed';
type CardDensity = 'comfortable' | 'compact';

interface ThemeSettings {
  colorScheme: ColorScheme;
  primaryColor: PrimaryColor;
  fontSize: FontSize;
  sidebarStyle: SidebarStyle;
  cardDensity: CardDensity;
}

const defaultSettings: ThemeSettings = {
  colorScheme: 'light',
  primaryColor: 'amber',
  fontSize: 'medium',
  sidebarStyle: 'icons-labels',
  cardDensity: 'comfortable',
};

const colorSchemes: { value: ColorScheme; label: string; icon: typeof Sun; description: string }[] = [
  { value: 'light', label: 'Light', icon: Sun, description: 'Always use light mode' },
  { value: 'dark', label: 'Dark', icon: Moon, description: 'Always use dark mode' },
  { value: 'system', label: 'System', icon: Monitor, description: 'Follow system preference' },
];

const colorOptions: { value: PrimaryColor; label: string; swatch: string }[] = [
  { value: 'amber', label: 'Amber', swatch: 'bg-amber-500' },
  { value: 'blue', label: 'Blue', swatch: 'bg-blue-500' },
  { value: 'green', label: 'Green', swatch: 'bg-green-500' },
  { value: 'purple', label: 'Purple', swatch: 'bg-purple-500' },
  { value: 'rose', label: 'Rose', swatch: 'bg-rose-500' },
  { value: 'teal', label: 'Teal', swatch: 'bg-teal-500' },
];

const fontSizes: { value: FontSize; label: string; preview: string }[] = [
  { value: 'small', label: 'Small', preview: 'text-sm' },
  { value: 'medium', label: 'Medium', preview: 'text-base' },
  { value: 'large', label: 'Large', preview: 'text-lg' },
];

const sidebarStyles: { value: SidebarStyle; label: string }[] = [
  { value: 'icons-only', label: 'Icons only' },
  { value: 'icons-labels', label: 'Icons + labels' },
  { value: 'collapsed', label: 'Collapsed' },
];

const densities: { value: CardDensity; label: string; cardClass: string }[] = [
  { value: 'comfortable', label: 'Comfortable', cardClass: 'p-6 gap-6' },
  { value: 'compact', label: 'Compact', cardClass: 'p-3 gap-3' },
];

function SkeletonTheme() {
  return (
    <div className="space-y-6">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="animate-pulse space-y-3">
          <div className="h-4 w-32 rounded bg-muted" />
          <div className="grid grid-cols-3 gap-4">
            <div className="h-24 rounded-xl bg-muted" />
            <div className="h-24 rounded-xl bg-muted" />
            <div className="h-24 rounded-xl bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ThemeContent() {
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<ThemeSettings>(defaultSettings);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      showToast('success', 'Theme settings saved successfully');
    }, 600);
  };

  if (!loaded) return <SkeletonTheme />;

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground">Theme</span>
      </nav>

      {/* Color Scheme */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Color Scheme</h2>
          <p className="text-sm text-muted-foreground">Choose your preferred color scheme</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {colorSchemes.map((scheme) => {
            const Icon = scheme.icon;
            const selected = settings.colorScheme === scheme.value;
            return (
              <button
                key={scheme.value}
                onClick={() => setSettings((s) => ({ ...s, colorScheme: scheme.value }))}
                className={cn(
                  'relative flex flex-col items-center gap-3 rounded-xl border p-6 text-center transition-all',
                  selected
                    ? 'border-primary bg-primary/5 ring-2 ring-primary'
                    : 'border-border bg-card hover:border-muted-foreground/30',
                )}
              >
                {selected && (
                  <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3 w-3" />
                  </div>
                )}
                <div className={cn('flex h-12 w-12 items-center justify-center rounded-full', selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{scheme.label}</p>
                  <p className="text-xs text-muted-foreground">{scheme.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Primary Color */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Primary Color</h2>
          <p className="text-sm text-muted-foreground">Select the accent color for the dashboard</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {colorOptions.map((color) => {
            const selected = settings.primaryColor === color.value;
            return (
              <button
                key={color.value}
                onClick={() => setSettings((s) => ({ ...s, primaryColor: color.value }))}
                className={cn(
                  'flex flex-col items-center gap-2',
                )}
              >
                <div className={cn(
                  'h-10 w-10 rounded-full transition-all',
                  color.swatch,
                  selected ? 'ring-2 ring-offset-2 ring-offset-background ring-foreground' : 'ring-1 ring-transparent hover:ring-muted-foreground/30',
                )} />
                <span className={cn('text-xs', selected ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                  {color.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Font Size */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Font Size</h2>
          <p className="text-sm text-muted-foreground">Adjust the base font size</p>
        </div>
        <div className="flex gap-3">
          {fontSizes.map((size) => {
            const selected = settings.fontSize === size.value;
            return (
              <button
                key={size.value}
                onClick={() => setSettings((s) => ({ ...s, fontSize: size.value }))}
                className={cn(
                  'flex-1 rounded-xl border p-4 text-center transition-all',
                  selected
                    ? 'border-primary bg-primary/5 ring-2 ring-primary'
                    : 'border-border bg-card hover:border-muted-foreground/30',
                )}
              >
                <p className={cn('font-medium text-foreground', size.preview)}>{size.label}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sidebar Style */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Sidebar Style</h2>
          <p className="text-sm text-muted-foreground">Choose how the sidebar displays</p>
        </div>
        <div className="flex gap-3">
          {sidebarStyles.map((style) => {
            const selected = settings.sidebarStyle === style.value;
            return (
              <button
                key={style.value}
                onClick={() => setSettings((s) => ({ ...s, sidebarStyle: style.value }))}
                className={cn(
                  'flex-1 rounded-xl border p-4 text-center transition-all',
                  selected
                    ? 'border-primary bg-primary/5 ring-2 ring-primary'
                    : 'border-border bg-card hover:border-muted-foreground/30',
                )}
              >
                <div className={cn(
                  'mx-auto mb-2 flex items-center justify-center rounded-lg',
                  style.value === 'icons-only' ? 'w-12 gap-1' : style.value === 'collapsed' ? 'w-8' : 'w-20 gap-1.5',
                )}>
                  <div className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                  <div className={cn('h-2 rounded-full bg-muted-foreground/40', style.value === 'icons-only' ? 'hidden' : style.value === 'collapsed' ? 'hidden' : 'w-8')} />
                  {style.value !== 'collapsed' && (
                    <>
                      <div className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                      <div className={cn('h-2 rounded-full bg-muted-foreground/40', style.value === 'icons-only' ? 'hidden' : 'w-8')} />
                    </>
                  )}
                </div>
                <p className="font-medium text-foreground">{style.label}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Card Density */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Card Density</h2>
          <p className="text-sm text-muted-foreground">Control spacing within cards</p>
        </div>
        <div className="flex gap-3">
          {densities.map((density) => {
            const selected = settings.cardDensity === density.value;
            return (
              <button
                key={density.value}
                onClick={() => setSettings((s) => ({ ...s, cardDensity: density.value }))}
                className={cn(
                  'flex-1 rounded-xl border p-4 text-center transition-all',
                  selected
                    ? 'border-primary bg-primary/5 ring-2 ring-primary'
                    : 'border-border bg-card hover:border-muted-foreground/30',
                )}
              >
                <div className={cn(
                  'mx-auto mb-2 w-24 rounded-lg border bg-card',
                  density.cardClass === 'p-3 gap-3' ? 'p-2 space-y-1' : 'p-4 space-y-2',
                )}>
                  <div className="h-2 w-16 rounded bg-muted-foreground/30" />
                  <div className="h-2 w-12 rounded bg-muted-foreground/20" />
                </div>
                <p className="font-medium text-foreground">{density.label}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Preview */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Preview</h2>
          <p className="text-sm text-muted-foreground">Sample dashboard elements with your theme</p>
        </div>
        <div className="overflow-hidden rounded-xl border bg-card">
          {/* Mock sidebar */}
          <div className="flex">
            <div className="hidden w-56 border-r bg-muted/30 p-4 md:block">
              <div className="mb-6 flex items-center gap-2">
                <div className="h-6 w-6 rounded bg-primary" />
                <span className="text-sm font-semibold text-foreground">BakeryOS</span>
              </div>
              {['Dashboard', 'Orders', 'Products', 'Customers', 'Reports'].map((item) => (
                <div key={item} className="mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground">
                  <div className="h-2 w-2 rounded-full bg-muted-foreground/40" />
                  {item}
                </div>
              ))}
            </div>
            <div className="flex-1 space-y-4 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Dashboard Overview</h3>
                  <p className="text-xs text-muted-foreground">Welcome back, Admin</p>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Palette className="h-4 w-4" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {['Total Revenue', 'Orders', 'Customers'].map((stat) => (
                  <div key={stat} className="rounded-lg border bg-card p-4">
                    <p className="text-xs text-muted-foreground">{stat}</p>
                    <p className="mt-1 text-lg font-bold text-foreground">
                      {stat === 'Total Revenue' && '$12,450'}
                      {stat === 'Orders' && '156'}
                      {stat === 'Customers' && '89'}
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border bg-card p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">Recent Orders</span>
                  <span className="text-xs text-muted-foreground">View all</span>
                </div>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between border-b py-2 text-sm last:border-0">
                    <span className="text-foreground">Order #{1000 + i}</span>
                    <span className="text-muted-foreground">$45.00</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Save Button */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Save className={cn('h-4 w-4', saving && 'animate-spin')} />
        {saving ? 'Saving...' : 'Save Theme'}
      </button>
    </div>
  );
}

export default function ThemePage() {
  return <ThemeContent />;
}
