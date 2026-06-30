export interface Metric {
  id: string;
  name: string;
  value: number;
  unit: string;
  period: string;
  timestamp: string;
}

export interface Report {
  id: string;
  name: string;
  type: string;
  period: string;
  data: Record<string, unknown>;
  generatedAt: string;
}

export interface Dashboard {
  id: string;
  name: string;
  widgets: DashboardWidget[];
  layout: Record<string, unknown>;
}

export interface DashboardWidget {
  id: string;
  type: string;
  title: string;
  metric: string;
  period: string;
  position: number;
}
