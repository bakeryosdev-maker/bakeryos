import { describe, it, expect } from 'vitest';
import { SkeletonCard, SkeletonTable, SkeletonChart } from '@/components/ui/skeleton';
import { render } from '@testing-library/react';

describe('SkeletonCard', () => {
  it('renders a shimmer placeholder', () => {
    const { container } = render(<SkeletonCard />);
    const div = container.firstChild as HTMLElement;
    expect(div).toBeInTheDocument();
    expect(div.className).toContain('animate-pulse');
    expect(div.className).toContain('rounded-xl');
    expect(div.className).toContain('bg-muted');
  });
});

describe('SkeletonChart', () => {
  it('renders with default height', () => {
    const { container } = render(<SkeletonChart />);
    const div = container.firstChild as HTMLElement;
    expect(div).toBeInTheDocument();
    expect(div.style.height).toBe('260px');
  });

  it('renders with custom height', () => {
    const { container } = render(<SkeletonChart height={400} />);
    const div = container.firstChild as HTMLElement;
    expect(div.style.height).toBe('400px');
  });
});

describe('SkeletonTable', () => {
  it('renders default 5 skeleton rows', () => {
    const { container } = render(<SkeletonTable />);
    const rows = container.firstChild!.childNodes;
    expect(rows).toHaveLength(5);
  });

  it('renders custom number of rows', () => {
    const { container } = render(<SkeletonTable rows={3} />);
    const rows = container.firstChild!.childNodes;
    expect(rows).toHaveLength(3);
  });

  it('renders rows with correct height', () => {
    const { container } = render(<SkeletonTable rows={1} height={60} />);
    const row = container.firstChild!.firstChild as HTMLElement;
    expect(row.style.height).toBe('60px');
  });
});
