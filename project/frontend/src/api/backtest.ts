import type { BacktestRow } from './metrics'

export type BacktestResponse = { rows: BacktestRow[] }

export async function fetchBacktest(baseUrl = 'http://localhost:8000'): Promise<BacktestResponse> {
  const res = await fetch(`${baseUrl}/api/backtest`)
  if (!res.ok) throw new Error('Failed to fetch backtest')
  return res.json()
}