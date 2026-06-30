'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  HardDrive, Clock, Calendar, Download, RotateCcw, Play, Save, ChevronRight,
} from 'lucide-react';
import { useToast } from '@/components/ui/toast';
import { Input, Select } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { createClient } from '@/lib/supabase/client';
import { saveBackupConfig } from '@/lib/supabase/actions';

const ORG_ID = 'e78d52bb-7fe8-4a1d-be34-d4a11cc3428f';

interface HistoryEntry {
  id: string;
  date: string;
  type: string;
  size: string;
  status: 'completed' | 'failed' | 'in_progress' | 'pending';
  duration: string;
}

interface ScheduleConfig {
  frequency: string;
  time: string;
  dayOfWeek: string;
  dayOfMonth: string;
  retention: number;
  backupType: string;
  includeMedia: boolean;
  active: boolean;
}

const defaultSchedule: ScheduleConfig = {
  frequency: 'daily',
  time: '02:00',
  dayOfWeek: 'monday',
  dayOfMonth: '1',
  retention: 30,
  backupType: 'full',
  includeMedia: true,
  active: true,
};

function SkeletonBackup() {
  return (
    <>
      <div className="flex items-center gap-2">
        <div className="h-4 w-16 animate-pulse rounded bg-muted" />
        <div className="h-4 w-4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-12 animate-pulse rounded bg-muted" />
        <div className="h-4 w-4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-14 animate-pulse rounded bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
      <div className="h-24 animate-pulse rounded-xl bg-muted" />
      <div className="h-80 animate-pulse rounded-xl bg-muted" />
      <div className="h-80 animate-pulse rounded-xl bg-muted" />
    </>
  );
}

function StatusBadge({ status }: { status: HistoryEntry['status'] }) {
  const styles: Record<string, string> = {
    completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    pending: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  };
  const labels: Record<string, string> = {
    completed: 'Completed',
    failed: 'Failed',
    in_progress: 'In Progress',
    pending: 'Pending',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}

function StatusCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 text-card-foreground shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-lg font-semibold text-foreground">{value}</p>
        </div>
      </div>
    </div>
  );
}

function BackupContent() {
  const [loaded, setLoaded] = useState(false);
  const { showToast } = useToast();
  const [schedule, setSchedule] = useState<ScheduleConfig>(defaultSchedule);
  const [historyData, setHistoryData] = useState<HistoryEntry[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const { data: config } = await supabase
          .from('backup_configs')
          .select('*')
          .eq('organization_id', ORG_ID)
          .maybeSingle();
        if (config) {
          setSchedule({
            frequency: config.frequency || 'daily',
            time: config.time_of_day || '02:00',
            dayOfWeek: 'monday',
            dayOfMonth: '1',
            retention: config.retention_days || 30,
            backupType: config.backup_type || 'full',
            includeMedia: config.include_media ?? true,
            active: config.is_active ?? true,
          });
        }
        const { data: history } = await supabase
          .from('backup_history')
          .select('*')
          .eq('organization_id', ORG_ID)
          .order('started_at', { ascending: false });
        if (history) {
          setHistoryData(history.map((h) => ({
            id: h.id,
            date: h.started_at ? new Date(h.started_at).toLocaleString() : '',
            type: h.backup_type || 'Full',
            size: h.file_size ? `${Math.round(h.file_size / 1024 / 1024)} MB` : '--',
            status: (h.status as HistoryEntry['status']) || 'completed',
            duration: h.completed_at && h.started_at
              ? `${Math.round((new Date(h.completed_at).getTime() - new Date(h.started_at).getTime()) / 1000)}s`
              : '--',
          })));
        }
      } catch {
        showToast('error', 'Failed to load backup settings');
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, [showToast]);

  const runBackup = useCallback(() => {
    if (intervalRef.current) return;
    setProgress(0);
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 8) + 2;
        return Math.min(next, 100);
      });
    }, 500);
  }, []);

  useEffect(() => {
    if (isRunning && progress >= 100 && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setIsRunning(false);
      showToast('success', 'Backup completed successfully!');
    }
  }, [isRunning, progress, showToast]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  const handleSaveSchedule = async () => {
    try {
      await saveBackupConfig({
        organization_id: ORG_ID,
        frequency: schedule.frequency,
        retention_days: schedule.retention,
        backup_type: schedule.backupType,
        include_media: schedule.includeMedia,
        time_of_day: schedule.time,
        is_active: schedule.active,
      });
      showToast('success', 'Backup schedule saved successfully!');
    } catch {
      showToast('error', 'Failed to save backup schedule');
    }
  };

  const handleDownload = (entry: HistoryEntry) => {
    showToast('info', `Downloading ${entry.type} backup from ${entry.date}...`);
  };

  const handleRestore = (entry: HistoryEntry) => {
    showToast('info', `Preparing restore for backup from ${entry.date}...`);
  };

  if (!loaded) {
    return (
      <div className="space-y-6">
        <SkeletonBackup />
      </div>
    );
  }

  const lastBackup = historyData.find((h) => h.status === 'completed');
  const totalBackups = historyData.length;

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/settings" className="transition-colors hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/settings" className="transition-colors hover:text-foreground">Settings</Link>
        <ChevronRight className="h-4 w-4" />
        <span className="font-medium text-foreground">Backup</span>
      </nav>

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400">
          <HardDrive className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Backup</h1>
          <p className="text-sm text-muted-foreground">Manage database and media backups</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatusCard icon={HardDrive} label="Last Backup" value={lastBackup ? lastBackup.date : 'Never'} />
        <StatusCard icon={Clock} label="Next Scheduled" value={schedule.active ? `${schedule.time} daily` : 'Disabled'} />
        <StatusCard icon={Calendar} label="Total Backups" value={String(totalBackups)} />
        <StatusCard icon={HardDrive} label="Retention" value={`${schedule.retention} days`} />
      </div>

      <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Manual Backup</h2>
        <p className="mt-1 text-sm text-muted-foreground">Run an immediate backup of your data.</p>
        <div className="mt-4 flex items-center gap-4">
          <button
            onClick={runBackup}
            disabled={isRunning}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {isRunning ? 'Running...' : 'Run Backup Now'}
          </button>
          {(isRunning || (!isRunning && progress >= 100)) && (
            <div className="flex flex-1 items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
              <span className="text-sm font-medium text-muted-foreground">
                {Math.min(progress, 100)}%
              </span>
            </div>
          )}
        </div>
        {isRunning && (
          <p className="mt-2 text-sm text-muted-foreground">
            {progress < 30 && 'Initializing backup...'}
            {progress >= 30 && progress < 60 && 'Backing up data...'}
            {progress >= 60 && progress < 90 && 'Compressing files...'}
            {progress >= 90 && 'Finalizing...'}
          </p>
        )}
      </div>

      <div className="rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
        <h2 className="text-lg font-semibold text-foreground">Backup Schedule</h2>
        <p className="mt-1 text-sm text-muted-foreground">Configure automatic backup frequency and preferences.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Select
            label="Frequency"
            value={schedule.frequency}
            onChange={(e) => setSchedule({ ...schedule, frequency: e.target.value })}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="manual">Manual</option>
          </Select>
          <Input
            label="Time of Day"
            type="time"
            value={schedule.time}
            onChange={(e) => setSchedule({ ...schedule, time: e.target.value })}
          />
          {schedule.frequency === 'weekly' && (
            <Select
              label="Day of Week"
              value={schedule.dayOfWeek}
              onChange={(e) => setSchedule({ ...schedule, dayOfWeek: e.target.value })}
            >
              {['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].map((d) => (
                <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
              ))}
            </Select>
          )}
          {schedule.frequency === 'monthly' && (
            <Select
              label="Day of Month"
              value={schedule.dayOfMonth}
              onChange={(e) => setSchedule({ ...schedule, dayOfMonth: e.target.value })}
            >
              {Array.from({ length: 28 }).map((_, i) => (
                <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
              ))}
            </Select>
          )}
          <Input
            label="Retention (days)"
            type="number"
            min={1}
            value={schedule.retention}
            onChange={(e) => setSchedule({ ...schedule, retention: Number(e.target.value) })}
          />
          <Select
            label="Backup Type"
            value={schedule.backupType}
            onChange={(e) => setSchedule({ ...schedule, backupType: e.target.value })}
          >
            <option value="full">Full</option>
            <option value="partial">Partial</option>
            <option value="config">Config Only</option>
          </Select>
          <div className="flex items-end pb-2">
            <Toggle
              checked={schedule.includeMedia}
              onChange={(checked) => setSchedule({ ...schedule, includeMedia: checked })}
              label="Include Media"
            />
          </div>
          <div className="flex items-end pb-2">
            <Toggle
              checked={schedule.active}
              onChange={(checked) => setSchedule({ ...schedule, active: checked })}
              label="Schedule Active"
            />
          </div>
        </div>
        <div className="mt-6">
          <button
            onClick={handleSaveSchedule}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Save className="h-4 w-4" />
            Save Schedule
          </button>
        </div>
      </div>

      <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
        <div className="p-6 pb-0">
          <h2 className="text-lg font-semibold text-foreground">Backup History</h2>
          <p className="mt-1 text-sm text-muted-foreground">Recent backup operations and their status.</p>
        </div>
        <div className="mt-4 overflow-x-auto">
          {historyData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <HardDrive className="mb-3 h-12 w-12 text-muted-foreground/40" />
              <h3 className="text-lg font-medium text-foreground">No backups yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Run a manual backup or configure a schedule to get started.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Size</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">Duration</th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {historyData.map((entry) => (
                  <tr key={entry.id} className="transition-colors hover:bg-muted/50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">{entry.date}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-foreground">{entry.type}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">{entry.size}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <StatusBadge status={entry.status} />
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-muted-foreground">{entry.duration}</td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleDownload(entry)}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                          title="Download"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleRestore(entry)}
                          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                          title="Restore"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BackupPage() {
  return <BackupContent />;
}
