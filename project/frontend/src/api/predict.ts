export type PredictRequest = {
  amount: number
  transdatetime: string
  cst_dim_id?: string
  direction?: string
}

export type ShapFeature = {
  name: string
  value: number
  contribution: number
}

export type PredictResponse = {
  probability: number
  decision: 'allow' | 'block'
  threshold: number
  shap: {
    expected_value: number | null
    features: ShapFeature[]
  }
}

export async function postPredict(body: PredictRequest, baseUrl = 'http://localhost:8000'): Promise<PredictResponse> {
  const res = await fetch(`${baseUrl}/api/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!res.ok) throw new Error('Failed to predict')
  return res.json()
}