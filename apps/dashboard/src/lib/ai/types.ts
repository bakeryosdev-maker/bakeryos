export interface InventoryItem {
  id: string;
  product: string;
  sku: string;
  batch: string;
  category: string;
  store: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  expiryDate: string;
  status: string;
}

export interface InventoryMovement {
  id: string;
  date: string;
  product: string;
  type: string;
  quantity: number;
  before: number;
  after: number;
  reference: string;
  reason: string;
}

export interface StockDifference {
  product: string;
  sku: string;
  expectedClosing: number;
  actualClosing: number;
  variance: number;
  costPerUnit: number;
  varianceValue: number;
  store: string;
  date: string;
}

export interface Anomaly {
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: string;
  product: string;
  store: string;
  description: string;
  impact: number;
  confidence: number;
}

export interface StockExplanation {
  product: string;
  sku: string;
  variance: number;
  likelyCauses: { cause: string; probability: number }[];
  timeRange: string;
  confidence: number;
}

export interface CorrectionSuggestion {
  product: string;
  sku: string;
  action: string;
  reason: string;
  expectedOutcome: string;
  priority: 'urgent' | 'high' | 'medium' | 'low';
}

export interface AgentAnalysis {
  anomalies: Anomaly[];
  explanations: StockExplanation[];
  corrections: CorrectionSuggestion[];
  summary: string;
  analyzedAt: string;
}

export interface AgentConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}
