export type OptionsResponse = {
  clients: string[]
  directions: string[]
  amount_median: number
  last_date: string
}

export async function fetchOptions(baseUrl = 'http://localhost:8000'): Promise<OptionsResponse> {
  const res = await fetch(`${baseUrl}/api/options`)
  if (!res.ok) throw new Error('Failed to fetch options')
  return res.json()
}