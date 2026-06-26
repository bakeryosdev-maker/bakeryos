import type {
  AgentAnalysis,
  AgentConfig,
  InventoryItem,
  InventoryMovement,
  StockDifference,
  Anomaly,
  StockExplanation,
  CorrectionSuggestion,
} from './types';
import { createProvider } from './provider';

function systemPrompt(): string {
  return `You are an AI inventory analyst for a bakery chain. Your task is to analyze inventory data and return structured insights.

Rules:
- Use ONLY the data provided. Do not invent facts.
- Be precise with numbers.
- Flag genuine anomalies, not normal fluctuations.
- Prioritize high-impact issues.
- Respond with valid JSON matching the requested schema.`;
}

function buildAnalysisPrompt(
  items: InventoryItem[],
  movements: InventoryMovement[],
  differences: StockDifference[],
): string {
  return `Analyze this bakery inventory data and return anomalies, explanations, and correction suggestions.

INVENTORY ITEMS:
${JSON.stringify(items, null, 2)}

MOVEMENTS (last 30 days):
${JSON.stringify(movements, null, 2)}

STOCK DIFFERENCES (variance between expected vs actual):
${JSON.stringify(differences, null, 2)}

Return a JSON object with this structure:
{
  "anomalies": [
    {
      "severity": "critical" | "high" | "medium" | "low",
      "type": "string (e.g. 'unexpected_depletion', 'expiry_risk', 'counting_error', 'theft_pattern', 'system_mismatch')",
      "product": "product name",
      "store": "store name",
      "description": "clear explanation of what is anomalous",
      "impact": "estimated financial impact as number",
      "confidence": 0.0 to 1.0
    }
  ],
  "explanations": [
    {
      "product": "product name",
      "sku": "sku code",
      "variance": "numeric variance value",
      "likelyCauses": [{"cause": "description", "probability": 0.0 to 1.0}],
      "timeRange": "affected time period",
      "confidence": 0.0 to 1.0
    }
  ],
  "corrections": [
    {
      "product": "product name",
      "sku": "sku code",
      "action": "specific corrective action",
      "reason": "why this action is needed",
      "expectedOutcome": "what will improve",
      "priority": "urgent" | "high" | "medium" | "low"
    }
  ],
  "summary": "A brief 2-3 sentence summary of findings"
}`;
}

export function createAgent(config: AgentConfig) {
  const provider = createProvider(config);

  async function analyze(
    items: InventoryItem[],
    movements: InventoryMovement[],
    differences: StockDifference[],
  ): Promise<AgentAnalysis> {
    const messages = [
      { role: 'system' as const, content: systemPrompt() },
      { role: 'user' as const, content: buildAnalysisPrompt(items, movements, differences) },
    ];

    try {
      return await provider.chatJSON<AgentAnalysis>(messages);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown AI error';
      return {
        anomalies: [],
        explanations: [],
        corrections: [],
        summary: `Analysis unavailable: ${message}`,
        analyzedAt: new Date().toISOString(),
      };
    }
  }

  async function detectAnomalies(
    items: InventoryItem[],
    movements: InventoryMovement[],
  ): Promise<Anomaly[]> {
    const prompt = `Analyze these inventory items and movements for anomalies. Return a JSON array of anomalies only.
Anomalies include: unexpected stock changes, unusual patterns, expiry risks, suspicious movements, counting mismatches.

INVENTORY ITEMS:
${JSON.stringify(items, null, 2)}

MOVEMENTS:
${JSON.stringify(movements, null, 2)}`;

    const messages = [
      { role: 'system' as const, content: systemPrompt() },
      { role: 'user' as const, content: prompt + '\nRespond with a JSON array of anomalies. Just the array, no wrapping object.' },
    ];

    try {
      return await provider.chatJSON<Anomaly[]>(messages);
    } catch {
      return [];
    }
  }

  async function explainDifferences(
    differences: StockDifference[],
    movements: InventoryMovement[],
  ): Promise<StockExplanation[]> {
    const prompt = `Explain why these stock differences occurred, based on the movement history.

DIFFERENCES:
${JSON.stringify(differences, null, 2)}

MOVEMENTS:
${JSON.stringify(movements, null, 2)}`;

    const messages = [
      { role: 'system' as const, content: systemPrompt() },
      { role: 'user' as const, content: prompt + '\nRespond with a JSON array of explanations. Just the array.' },
    ];

    try {
      return await provider.chatJSON<StockExplanation[]>(messages);
    } catch {
      return [];
    }
  }

  async function suggestCorrections(
    differences: StockDifference[],
    anomalies: Anomaly[],
  ): Promise<CorrectionSuggestion[]> {
    const prompt = `Suggest inventory corrections based on these differences and identified anomalies.

DIFFERENCES:
${JSON.stringify(differences, null, 2)}

ANOMALIES:
${JSON.stringify(anomalies, null, 2)}`;

    const messages = [
      { role: 'system' as const, content: systemPrompt() },
      { role: 'user' as const, content: prompt + '\nRespond with a JSON array of correction suggestions. Just the array.' },
    ];

    try {
      return await provider.chatJSON<CorrectionSuggestion[]>(messages);
    } catch {
      return [];
    }
  }

  return { analyze, detectAnomalies, explainDifferences, suggestCorrections };
}
