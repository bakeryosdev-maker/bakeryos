import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createAgent } from './agent';
import type { AgentConfig, InventoryItem, InventoryMovement, StockDifference, AgentAnalysis } from './types';

const config: AgentConfig = {
  apiKey: 'test-key',
  baseUrl: 'https://fake-api.test/v1',
  model: 'test-model',
};

function makeItems(overrides: Partial<InventoryItem>[] = []): InventoryItem[] {
  return overrides.length > 0
    ? overrides.map((o, i) => ({ id: String(i + 1), product: 'Test Product', sku: 'TST-001', batch: 'B-001', category: 'dry', store: 'Test Store', quantity: 100, unit: 'kg', unitCost: 50, totalCost: 5000, expiryDate: '2027-01-01', status: 'In Stock', ...o }))
    : [{ id: '1', product: 'Test Product', sku: 'TST-001', batch: 'B-001', category: 'dry', store: 'Test Store', quantity: 100, unit: 'kg', unitCost: 50, totalCost: 5000, expiryDate: '2027-01-01', status: 'In Stock' }];
}

function makeMovements(overrides: Partial<InventoryMovement>[] = []): InventoryMovement[] {
  return overrides.length > 0
    ? overrides.map((o, i) => ({ id: `m${i + 1}`, date: '2026-06-20', product: 'Test Product', type: 'Received', quantity: 10, before: 90, after: 100, reference: 'PO-001', reason: 'Test', ...o }))
    : [{ id: 'm1', date: '2026-06-20', product: 'Test Product', type: 'Received', quantity: 10, before: 90, after: 100, reference: 'PO-001', reason: 'Test' }];
}

function makeDifferences(overrides: Partial<StockDifference>[] = []): StockDifference[] {
  return overrides.length > 0
    ? overrides.map((o, i) => ({ product: 'Test Product', sku: 'TST-001', expectedClosing: 100, actualClosing: 95, variance: 5, costPerUnit: 50, varianceValue: 250, store: 'Test Store', date: '2026-06-21', ...o }))
    : [{ product: 'Test Product', sku: 'TST-001', expectedClosing: 100, actualClosing: 95, variance: 5, costPerUnit: 50, varianceValue: 250, store: 'Test Store', date: '2026-06-21' }];
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('createAgent', () => {
  describe('analyze', () => {
    it('returns parsed analysis on successful API call', async () => {
      const mockResponse: AgentAnalysis = {
        anomalies: [{ severity: 'high', type: 'stock_mismatch', product: 'Test Product', store: 'Test Store', description: 'Variance detected', impact: 250, confidence: 0.85 }],
        explanations: [{ product: 'Test Product', sku: 'TST-001', variance: 5, likelyCauses: [{ cause: 'Counting error', probability: 0.7 }], timeRange: '2026-06-20 to 2026-06-21', confidence: 0.8 }],
        corrections: [{ product: 'Test Product', sku: 'TST-001', action: 'Recount stock', reason: 'Variance exceeds threshold', expectedOutcome: 'Accurate count', priority: 'high' }],
        summary: 'One anomaly found in Test Product.',
        analyzedAt: new Date().toISOString(),
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: JSON.stringify(mockResponse) } }],
        }),
      });

      const agent = createAgent(config);
      const result = await agent.analyze(makeItems(), makeMovements(), makeDifferences());

      expect(result.anomalies).toHaveLength(1);
      expect(result.anomalies[0].severity).toBe('high');
      expect(result.corrections[0].priority).toBe('high');
      expect(result.summary).toBe('One anomaly found in Test Product.');
    });

    it('returns empty analysis on API error', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const agent = createAgent(config);
      const result = await agent.analyze(makeItems(), makeMovements(), makeDifferences());

      expect(result.anomalies).toHaveLength(0);
      expect(result.summary).toContain('Analysis unavailable');
    });

    it('returns empty analysis on non-ok response', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        text: () => Promise.resolve('Unauthorized'),
      });

      const agent = createAgent(config);
      const result = await agent.analyze(makeItems(), makeMovements(), makeDifferences());

      expect(result.anomalies).toHaveLength(0);
      expect(result.summary).toContain('Analysis unavailable');
    });

    it('handles malformed JSON from API', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: 'not valid json' } }],
        }),
      });

      const agent = createAgent(config);
      const result = await agent.analyze(makeItems(), makeMovements(), makeDifferences());

      expect(result.anomalies).toHaveLength(0);
      expect(result.summary).toContain('Analysis unavailable');
    });
  });

  describe('detectAnomalies', () => {
    it('returns anomalies array on success', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: JSON.stringify([{ severity: 'critical', type: 'unexpected_depletion', product: 'Flour', store: 'Downtown', description: 'Stock dropped 50% overnight', impact: 500, confidence: 0.9 }]) } }],
        }),
      });

      const agent = createAgent(config);
      const result = await agent.detectAnomalies(makeItems(), makeMovements());
      expect(result).toHaveLength(1);
      expect(result[0].severity).toBe('critical');
    });

    it('returns empty array on API failure', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('fail'));
      const agent = createAgent(config);
      const result = await agent.detectAnomalies(makeItems(), makeMovements());
      expect(result).toEqual([]);
    });
  });

  describe('explainDifferences', () => {
    it('returns explanations array on success', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: JSON.stringify([{ product: 'Butter', sku: 'BUT-001', variance: 3, likelyCauses: [{ cause: 'Miscount', probability: 0.6 }], timeRange: '1 day', confidence: 0.7 }]) } }],
        }),
      });

      const agent = createAgent(config);
      const result = await agent.explainDifferences(makeDifferences(), makeMovements());
      expect(result).toHaveLength(1);
      expect(result[0].likelyCauses[0].probability).toBeCloseTo(0.6);
    });
  });

  describe('suggestCorrections', () => {
    it('returns corrections array on success', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: JSON.stringify([{ product: 'Butter', sku: 'BUT-001', action: 'Recount', reason: 'Variance of 3 units', expectedOutcome: 'Fix count', priority: 'medium' }]) } }],
        }),
      });

      const agent = createAgent(config);
      const result = await agent.suggestCorrections(makeDifferences(), []);
      expect(result).toHaveLength(1);
      expect(result[0].action).toBe('Recount');
    });
  });
});
