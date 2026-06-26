import { NextResponse } from 'next/server';
import { createAgent } from '@/lib/ai/agent';
import type { InventoryItem, InventoryMovement, StockDifference } from '@/lib/ai/types';

function getConfig() {
  return {
    apiKey: process.env.AI_API_KEY || '',
    baseUrl: process.env.AI_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.AI_MODEL || 'gpt-4o-mini',
  };
}

export async function POST(request: Request) {
  try {
    const config = getConfig();

    if (!config.apiKey) {
      return NextResponse.json({ error: 'AI_API_KEY not configured' }, { status: 503 });
    }

    const body: {
      items?: InventoryItem[];
      movements?: InventoryMovement[];
      differences?: StockDifference[];
      mode?: 'full' | 'anomalies' | 'explanations' | 'corrections';
    } = await request.json();

    const items = body.items ?? [];
    const movements = body.movements ?? [];
    const differences = body.differences ?? [];
    const mode = body.mode ?? 'full';

    if (items.length === 0 && movements.length === 0 && differences.length === 0) {
      return NextResponse.json({ error: 'No data provided' }, { status: 400 });
    }

    const agent = createAgent(config);

    switch (mode) {
      case 'anomalies': {
        const anomalies = await agent.detectAnomalies(items, movements);
        return NextResponse.json({ anomalies });
      }
      case 'explanations': {
        const explanations = await agent.explainDifferences(differences, movements);
        return NextResponse.json({ explanations });
      }
      case 'corrections': {
        const anomalies = await agent.detectAnomalies(items, movements);
        const corrections = await agent.suggestCorrections(differences, anomalies);
        return NextResponse.json({ corrections });
      }
      default: {
        const analysis = await agent.analyze(items, movements, differences);
        return NextResponse.json(analysis);
      }
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'AI analysis failed' },
      { status: 500 },
    );
  }
}
