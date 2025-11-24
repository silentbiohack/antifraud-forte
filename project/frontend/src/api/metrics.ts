export type Metrics = {
  precision: number
  recall: number
  f_beta: number
  roc_auc: number
  tp: number
  fp: number
  tn: number
  fn: number
}

export type ThresholdRow = {
  threshold: number
  precision: number
  recall: number
  f_beta: number
  tp: number
  fp: number
}

export type BacktestRow = {
  period: string
  precision: number
  recall: number
  f_beta: number
  tp: number
  fp: number
  tn: number
  fn: number
}

export type MetricsResponse = {
  val: Metrics
  test: Metrics
  thresholds: ThresholdRow[]
  last_trained: number | null
  feature_importances?: { name: string, importance: number }[]
  backtest?: BacktestRow[]
  model_info?: { trained_at: number | null, type: string | null, train_from: string | null, train_to: string | null }
  class_distribution?: { split: string, n0: number, n1: number, fraud_pct: number }[]
  business?: { cost_fp: number, benefit_tp: number }
  current_threshold?: number
  shap_summary?: { name: string, mean_abs_shap: number }[]
}

export async function fetchMetrics(baseUrl = 'http://localhost:8000'): Promise<MetricsResponse> {
  const res = await fetch(`${baseUrl}/api/metrics?ts=${Date.now()}`, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
  if (!res.ok) throw new Error('Failed to fetch metrics')
  return res.json()
}