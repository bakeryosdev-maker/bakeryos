import { test, expect } from '@playwright/test';

test.describe('AI Agent Integration', () => {
  test('AI API route responds to requests', async ({ request }) => {
    const res = await request.post('/api/ai/inventory', {
      data: {
        items: [{ id: '1', product: 'Test', sku: 'T-001', batch: 'B-1', category: 'dry', store: 'Store', quantity: 10, unit: 'kg', unitCost: 50, totalCost: 500, expiryDate: '2027-01-01', status: 'In Stock' }],
        movements: [],
        differences: [],
      },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('anomalies');
    expect(body).toHaveProperty('summary');
  });

  test('AI API route rejects empty data', async ({ request }) => {
    const res = await request.post('/api/ai/inventory', {
      data: { items: [], movements: [], differences: [] },
    });
    expect(res.status()).toBe(400);
  });
});
