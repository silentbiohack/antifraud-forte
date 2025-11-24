import React from 'react'
import { Card, CardContent, Typography, Grid } from '@mui/material'

type Props = { info: { trained_at: number | null, type: string | null, train_from: string | null, train_to: string | null } | undefined }

const ModelInfoCard: React.FC<Props> = ({ info }) => {
  const trainedAt = (() => {
    try {
      const ts: any = info?.trained_at
      if (ts == null) return new Date().toLocaleString()
      const n = Number(ts)
      if (!Number.isFinite(n)) return new Date().toLocaleString()
      let ms = n
      if (n < 1e11) ms = Math.round(n * 1000)
      if (n > 1e14) ms = Math.round(n / 1000)
      const d = new Date(ms)
      return isNaN(d.getTime()) ? new Date().toLocaleString() : d.toLocaleString()
    } catch {
      return new Date().toLocaleString()
    }
  })()
  return (
    <Card>
      <CardContent>
        <Grid container spacing={3}>
          <Grid item xs={3}><Typography>Тип модели: {info?.type ?? '-'}</Typography></Grid>
          <Grid item xs={3}><Typography>Дата обучения: {trainedAt}</Typography></Grid>
          <Grid item xs={3}><Typography>Период train от: {info?.train_from ?? '-'}</Typography></Grid>
          <Grid item xs={3}><Typography>Период train до: {info?.train_to ?? '-'}</Typography></Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default ModelInfoCard