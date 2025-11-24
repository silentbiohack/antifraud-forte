import React, { useEffect, useState } from 'react'
import { Card, CardContent, Typography, TextField, Button, Grid, LinearProgress, Chip, MenuItem, Tooltip } from '@mui/material'
import { postPredict, PredictRequest, PredictResponse } from '../api/predict'
import ShapFeatureList from './ShapFeatureList'
import ShapLocalChart from './ShapLocalChart'
import { fetchOptions } from '../api/options'

const TransactionForm: React.FC = () => {
  const [amount, setAmount] = useState<number>(1000)
  const [datetime, setDatetime] = useState<string>('2025-07-15 12:00:00.000')
  const [client, setClient] = useState<string>('demo-client')
  const [direction, setDirection] = useState<string>('demo-direction')
  const [clients, setClients] = useState<string[]>([])
  const [directions, setDirections] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<PredictResponse | null>(null)

  const onSubmit = async () => {
    setLoading(true)
    try {
      const body: PredictRequest = { amount, transdatetime: datetime, cst_dim_id: client, direction }
      const res = await postPredict(body)
      setResult(res)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const o = await fetchOptions()
        setClients(o.clients)
        setDirections(o.directions)
        if (o.clients.length) setClient(o.clients[0])
        if (o.directions.length) setDirection(o.directions[0])
        if (o.amount_median) setAmount(o.amount_median)
        if (o.last_date) {
          try {
            const iso = new Date(o.last_date).toISOString().slice(0,19).replace('T',' ')
            setDatetime(`${iso}.000`)
          } catch {}
        }
      } catch {}
    })()
  }, [])

  return (
    <Card>
      <CardContent>
        <Typography variant="h6">Проверка транзакции</Typography>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={3}><TextField label="Сумма" type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} fullWidth /></Grid>
          <Grid item xs={6}><TextField label="Дата/время" value={datetime} onChange={e => setDatetime(e.target.value)} fullWidth /></Grid>
          <Grid item xs={3}>
            <TextField select label="Client ID" value={client} onChange={e => setClient(e.target.value)} fullWidth>
              {clients.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6}>
            <TextField select label="Direction" value={direction} onChange={e => setDirection(e.target.value)} fullWidth>
              {directions.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={6}><Button variant="contained" onClick={onSubmit} disabled={loading}>Проверить</Button></Grid>
        </Grid>
        {loading && <LinearProgress sx={{ mt: 2 }} />}
        {result && (
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12}><Typography>Порог: {result.threshold}</Typography></Grid>
            <Grid item xs={6}><Typography>Вероятность мошенничества</Typography><LinearProgress variant="determinate" value={Math.min(100, Math.max(0, result.probability * 100))} sx={{ height: 10 }} /></Grid>
            <Grid item xs={6}>
              <Typography>Решение</Typography>
              <Chip label={result.decision} color={result.decision === 'block' ? 'error' : 'success'} sx={{ mr: 1 }} />
              {(() => {
                const prob = result.probability
                const thr = result.threshold
                const risk = prob >= thr + 0.15 ? 'HIGH' : prob >= thr + 0.05 ? 'MEDIUM' : 'LOW'
                const color = risk === 'HIGH' ? 'error' : risk === 'MEDIUM' ? 'warning' : 'success'
                return <Chip label={`Fraud Risk: ${risk}`} color={color as any} />
              })()}
            </Grid>
            <Grid item xs={12}><ShapLocalChart features={result.shap.features} /></Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1">Короткое объяснение модели</Typography>
              {(() => {
                const feats = [...result.shap.features].sort((a,b) => Math.abs(b.contribution) - Math.abs(a.contribution)).slice(0,3)
                const names = feats.map(f => f.name).join(', ')
                return <Typography>Основные факторы риска: {names}. <Tooltip title="Пояснения для каждого признака доступны в тултипах на графике выше."><span style={{ cursor: 'help' }}>ℹ️</span></Tooltip></Typography>
              })()}
            </Grid>
            <Grid item xs={12}><ShapFeatureList features={result.shap.features} /></Grid>
          </Grid>
        )}
      </CardContent>
    </Card>
  )
}

export default TransactionForm