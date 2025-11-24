export type ModelHistoryRow = {
  version: string
  trained_at: number
  val?: any
  test?: any
}

export type ModelHistoryResponse = { rows: ModelHistoryRow[] }

export async function fetchModelHistory(baseUrl = 'http://localhost:8000'): Promise<ModelHistoryResponse> {
  const res = await fetch(`${baseUrl}/api/model_history`)
  if (!res.ok) throw new Error('Failed to fetch model history')
  return res.json()
}

export type RetrainResponse = { message: string, version?: string, error?: string }

export async function postRetrain(baseUrl = 'http://localhost:8000'): Promise<RetrainResponse> {
  const res = await fetch(`${baseUrl}/api/retrain`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed to retrain')
  return res.json()
}

export async function postUploadRetrain(file: File, baseUrl = 'http://localhost:8000'): Promise<RetrainResponse> {
  const fd = new FormData()
  fd.append('file', file)
  const res = await fetch(`${baseUrl}/api/upload_retrain`, { method: 'POST', body: fd })
  if (!res.ok) throw new Error('Failed to upload and retrain')
  return res.json()
}